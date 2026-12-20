package com.pisethjavaschool.accesscontrol.registration.bootstrap;

import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.r2dbc.core.DatabaseClient;
import org.springframework.stereotype.Repository;
import reactor.core.publisher.Mono;

@Repository
@RequiredArgsConstructor
public class BootstrapAdminGrantStore {

    private final DatabaseClient databaseClient;

    // A retry for the same workflow is allowed; a different admin can never claim the singleton.
    public Mono<Boolean> claim(UUID bootstrapId, UUID userId) {
        return databaseClient.sql("""
                        INSERT INTO bootstrap_admin_grant (bootstrap_key, bootstrap_id, platform_user_id)
                        VALUES ('SYSTEM_ADMIN', :bootstrapId, :userId)
                        ON CONFLICT (bootstrap_key) DO NOTHING
                        RETURNING id
                        """)
                .bind("bootstrapId", bootstrapId)
                .bind("userId", userId)
                .map((row, metadata) -> row.get("id", UUID.class))
                .one()
                .map(id -> true)
                .switchIfEmpty(Mono.defer(() -> databaseClient.sql("""
                                SELECT EXISTS (
                                    SELECT 1 FROM bootstrap_admin_grant
                                    WHERE bootstrap_key = 'SYSTEM_ADMIN'
                                      AND bootstrap_id = :bootstrapId AND platform_user_id = :userId
                                ) AS same_workflow
                                """)
                        .bind("bootstrapId", bootstrapId)
                        .bind("userId", userId)
                        .map((row, metadata) -> Boolean.TRUE.equals(row.get("same_workflow", Boolean.class)))
                        .one()
                        .flatMap(same -> same ? Mono.just(false)
                                : Mono.error(new IllegalStateException("Bootstrap admin grant already belongs to another workflow")))));
    }
}