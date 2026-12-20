package com.pisethjavaschool.accesscontrol.registration;

import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.r2dbc.core.DatabaseClient;
import org.springframework.stereotype.Repository;
import reactor.core.publisher.Mono;

@Repository
@RequiredArgsConstructor
public class RegistrationRoleInbox {
    private final DatabaseClient databaseClient;

    public Mono<Boolean> claim(UUID eventId) {
        return databaseClient.sql("""
                        INSERT INTO registration_role_inbox (source_event_id)
                        VALUES (:eventId)
                        ON CONFLICT (source_event_id) DO NOTHING
                        RETURNING id
                        """)
                .bind("eventId", eventId)
                .map((row, metadata) -> row.get("id", UUID.class))
                .one()
                .map(id -> true)
                .defaultIfEmpty(false);
    }

}