package com.pisethjavaschool.userservice.platformstaff.bootstrap;

import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.r2dbc.core.DatabaseClient;
import org.springframework.stereotype.Repository;
import reactor.core.publisher.Mono;

@Repository
@RequiredArgsConstructor
public class BootstrapAdminStore {

    private final DatabaseClient databaseClient;

    // Caller holds one reactive transaction until the state transition commits.
    public Mono<BootstrapAdmin> lock() {
        return databaseClient.sql("""
                        SELECT id, platform_user_id, status
                        FROM bootstrap_admin
                        WHERE bootstrap_key = 'SYSTEM_ADMIN'
                        FOR UPDATE
                        """)
                .map((row, metadata) -> new BootstrapAdmin(
                        row.get("id", UUID.class),
                        row.get("platform_user_id", UUID.class),
                        BootstrapAdminStatus.valueOf(row.get("status", String.class))))
                .one()
                .switchIfEmpty(Mono.error(new IllegalStateException("Bootstrap admin row is missing")));
    }

    public Mono<Void> markPending(UUID id, UUID platformUserId) {
        return databaseClient.sql("""
                        UPDATE bootstrap_admin
                        SET platform_user_id = :userId, status = 'PENDING_ROLE', updated_at = CURRENT_TIMESTAMP
                        WHERE id = :id AND status = 'NEW'
                        """)
                .bind("id", id)
                .bind("userId", platformUserId)
                .fetch().rowsUpdated()
                .flatMap(this::requireUpdated);
    }

    public Mono<Void> markCompleted(UUID id, UUID platformUserId) {
        return databaseClient.sql("""
                        UPDATE bootstrap_admin
                        SET status = 'COMPLETED', updated_at = CURRENT_TIMESTAMP
                        WHERE id = :id AND platform_user_id = :userId AND status = 'PENDING_ROLE'
                        """)
                .bind("id", id)
                .bind("userId", platformUserId)
                .fetch().rowsUpdated()
                .flatMap(this::requireUpdated);
    }

    private Mono<Void> requireUpdated(long updated) {
        return updated == 1 ? Mono.empty()
                : Mono.error(new IllegalStateException("Unexpected bootstrap admin state"));
    }
}
