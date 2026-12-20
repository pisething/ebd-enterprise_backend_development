package com.pisethjavaschool.accesscontrol.registration.bootstrap;

import java.time.Instant;
import com.pisethjavaschool.accesscontrol.registration.RegistrationRoleInbox;
import com.pisethjavaschool.accesscontrol.common.enums.ScopeType;
import com.pisethjavaschool.accesscontrol.userrole.dto.AssignRoleByCodeRequest;
import com.pisethjavaschool.accesscontrol.userrole.facade.UserRoleFacade;
import com.pisethjavaschool.platform.events.bootstrap.BootstrapAdminEventTopics;
import com.pisethjavaschool.platform.events.bootstrap.BootstrapAdminRoleAssigned;
import com.pisethjavaschool.platform.events.bootstrap.BootstrapAdminRoleRequested;
import com.pisethjavaschool.platform.outbox.R2dbcOutboxWriter;
import com.pisethjavaschool.platform.security.PlatformAuditorContext;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import reactor.core.publisher.Mono;
import tools.jackson.databind.ObjectMapper;

@Service
@RequiredArgsConstructor
public class BootstrapAdminRoleConsumer {

    private final RegistrationRoleInbox inbox;
    private final BootstrapAdminGrantStore grantStore;
    private final UserRoleFacade userRoleFacade;
    private final R2dbcOutboxWriter outboxWriter;
    private final ObjectMapper objectMapper;

    @Transactional
    public Mono<Void> process(BootstrapAdminRoleRequested event) {
        return PlatformAuditorContext.withAuditorId(Mono.defer(() -> {
            if (event == null || event.eventId() == null || event.bootstrapId() == null
                    || event.platformUserId() == null || event.occurredAt() == null) {
                return Mono.error(new IllegalArgumentException("Invalid bootstrap role request"));
            }
            return inbox.claim(event.eventId())
                    .flatMap(claimed -> claimed ? grantAndConfirm(event) : Mono.empty());
        }), PlatformAuditorContext.REGISTRATION_SYSTEM_AUDITOR);
    }

    private Mono<Void> grantAndConfirm(BootstrapAdminRoleRequested event) {
        return grantStore.claim(event.bootstrapId(), event.platformUserId())
                .flatMap(firstGrant -> firstGrant
                        ? userRoleFacade.assignRoleByCode(event.platformUserId(),
                                new AssignRoleByCodeRequest("SYSTEM_ADMIN", null))
                                .filter(role -> role.scopeType() == ScopeType.GLOBAL && role.scopeId() == null
                                        && Boolean.TRUE.equals(role.active()))
                                .switchIfEmpty(Mono.error(new IllegalStateException("Bootstrap role is not an active global assignment")))
                                .then()
                        : Mono.empty())
                .then(Mono.defer(() -> outboxWriter.appendGenerated(BootstrapAdminEventTopics.ROLE_ASSIGNED,
                        event.bootstrapId().toString(),
                        eventId -> objectMapper.writeValueAsString(new BootstrapAdminRoleAssigned(
                                eventId, event.bootstrapId(), event.platformUserId(), Instant.now())))))
                .then();
    }
}