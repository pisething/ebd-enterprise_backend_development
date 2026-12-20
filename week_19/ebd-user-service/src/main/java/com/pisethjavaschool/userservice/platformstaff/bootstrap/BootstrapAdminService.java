package com.pisethjavaschool.userservice.platformstaff.bootstrap;

import java.time.Instant;
import java.util.SortedSet;
import java.util.TreeSet;
import java.util.UUID;
import java.util.stream.Collectors;

import com.pisethjavaschool.platform.events.bootstrap.BootstrapAdminEventTopics;
import com.pisethjavaschool.platform.events.bootstrap.BootstrapAdminRoleAssigned;
import com.pisethjavaschool.platform.events.bootstrap.BootstrapAdminRoleRequested;
import com.pisethjavaschool.platform.outbox.R2dbcOutboxWriter;
import com.pisethjavaschool.platform.security.PlatformAuditorContext;
import com.pisethjavaschool.userservice.authentication.keycloak.KeycloakUserClient;
import com.pisethjavaschool.userservice.platformstaff.dto.CreatePlatformStaffRequest;
import com.pisethjavaschool.userservice.platformstaff.mapper.PlatformStaffMapper;
import com.pisethjavaschool.userservice.user.enums.AccountStatus;
import com.pisethjavaschool.userservice.user.enums.RegistrationStatus;
import com.pisethjavaschool.userservice.user.enums.UserType;
import com.pisethjavaschool.userservice.user.repository.UserAccountRepository;
import com.pisethjavaschool.userservice.user.service.UserCommandService;
import jakarta.validation.Validator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import reactor.core.publisher.Mono;
import tools.jackson.databind.ObjectMapper;

@Service
@Slf4j
@RequiredArgsConstructor
public class BootstrapAdminService {

    private final BootstrapAdminStore store;
    private final UserAccountRepository accountRepository;
    private final UserCommandService userCommandService;
    private final PlatformStaffMapper mapper;
    private final Validator validator;
    private final R2dbcOutboxWriter outboxWriter;
    private final ObjectMapper objectMapper;
    private final KeycloakUserClient keycloakUserClient;

    @Transactional
    public Mono<Void> bootstrap(BootstrapAdminProperties properties) {
        return PlatformAuditorContext.withAuditorId(store.lock()
                .flatMap(bootstrap -> {
                    log.info("Bootstrap admin workflow: bootstrapId={}, status={}", bootstrap.id(), bootstrap.status());
                    return switch (bootstrap.status()) {
                        case COMPLETED -> {
                            log.info("Bootstrap admin already completed; skipping account creation");
                            yield Mono.empty();
                        }
                        // An explicitly enabled restart can recover a lost request/confirmation.
                        case PENDING_ROLE -> {
                            log.info("Retrying bootstrap admin role request: bootstrapId={}, platformUserId={}",
                                    bootstrap.id(), bootstrap.platformUserId());
                            yield publishRequest(bootstrap.id(), bootstrap.platformUserId());
                        }
                        case NEW -> initiate(bootstrap.id(), properties);
                    };
                }), PlatformAuditorContext.REGISTRATION_SYSTEM_AUDITOR);
    }

    private Mono<Void> initiate(UUID bootstrapId, BootstrapAdminProperties properties) {
        return accountRepository.existsByUserType(UserType.SYSTEM_ADMIN)
                .flatMap(exists -> {
                    if (exists) {
                        log.error("Bootstrap admin refused: an existing SYSTEM_ADMIN account was found");
                        return Mono.error(new IllegalStateException(
                                "A system administrator already exists; bootstrap will not adopt or replace it"));
                    }
                    log.info("Validating bootstrap admin configuration: bootstrapId={}", bootstrapId);
                    if (properties == null) {
                        log.error("Bootstrap admin configuration is missing");
                        return Mono.error(new IllegalArgumentException("Bootstrap admin configuration is missing"));
                    }
                    var request = new CreatePlatformStaffRequest(properties.firstName(), properties.lastName(),
                            properties.countryCode(), properties.phoneNumber(), properties.email(),
                            properties.password(), null);
                    validateConfiguration(request);
                    log.info("Bootstrap admin configuration validated; creating disabled identity: bootstrapId={}", bootstrapId);
                    return userCommandService.createPendingBootstrapAdmin(
                                    mapper.toCreateUserRequest(request, UserType.SYSTEM_ADMIN), bootstrapId)
                            .flatMap(user -> {
                                log.info("Bootstrap admin identity prepared: bootstrapId={}, platformUserId={}",
                                        bootstrapId, user.id());
                                return store.markPending(bootstrapId, user.id())
                                        .then(Mono.defer(() -> publishRequest(bootstrapId, user.id())));
                            });
                });
    }

    private void validateConfiguration(CreatePlatformStaffRequest request) {
        // Log only the property path and constraint name, never rejected values or interpolated messages.
        SortedSet<String> violations = validator.validate(request).stream()
                .map(violation -> violation.getPropertyPath() + " ("
                        + violation.getConstraintDescriptor().getAnnotation().annotationType().getSimpleName() + ")")
                .collect(Collectors.toCollection(TreeSet::new));

        if (!StringUtils.hasText(request.email())) {
            violations.add("email (required for bootstrap)");
        }
        if (!StringUtils.hasText(request.password())) {
            violations.add("password (required for bootstrap)");
        } else if (request.password().length() < 16) {
            violations.add("password (minimum 16 characters for bootstrap)");
        }

        if (!violations.isEmpty()) {
            String message = "Invalid bootstrap admin configuration: " + String.join("; ", violations)
                    + ". Verify bootstrap.admin properties and BOOTSTRAP_ADMIN_* environment variables.";
            log.error("{}", message);
            throw new IllegalArgumentException(message);
        }
    }

    private Mono<Void> publishRequest(UUID bootstrapId, UUID userId) {
        return outboxWriter.appendGenerated(BootstrapAdminEventTopics.ROLE_REQUESTED, bootstrapId.toString(),
                        eventId -> objectMapper.writeValueAsString(new BootstrapAdminRoleRequested(
                                eventId, bootstrapId, userId, Instant.now())))
                .doOnNext(eventId -> log.info("Bootstrap admin role request prepared in outbox: bootstrapId={}, eventId={}; awaiting commit",
                        bootstrapId, eventId))
                .then();
    }

    @Transactional
    public Mono<Void> roleAssigned(BootstrapAdminRoleAssigned event) {
        return PlatformAuditorContext.withAuditorId(Mono.defer(() -> {
            if (event == null || event.eventId() == null || event.bootstrapId() == null
                    || event.platformUserId() == null || event.occurredAt() == null) {
                return Mono.error(new IllegalArgumentException("Invalid bootstrap confirmation"));
            }
            return store.lock().flatMap(bootstrap -> {
                if (!bootstrap.id().equals(event.bootstrapId())
                        || !event.platformUserId().equals(bootstrap.platformUserId())) {
                    return Mono.error(new IllegalStateException("Bootstrap confirmation does not match the stored workflow"));
                }
                if (bootstrap.status() == BootstrapAdminStatus.COMPLETED) {
                    log.info("Bootstrap admin confirmation already processed: bootstrapId={}, eventId={}",
                            bootstrap.id(), event.eventId());
                    return Mono.empty();
                }
                if (bootstrap.status() != BootstrapAdminStatus.PENDING_ROLE) {
                    return Mono.error(new IllegalStateException("Bootstrap is not awaiting a role"));
                }
                log.info("Bootstrap admin role confirmed; enabling identity: bootstrapId={}, platformUserId={}",
                        bootstrap.id(), bootstrap.platformUserId());
                return activate(bootstrap);
            });
        }), PlatformAuditorContext.REGISTRATION_SYSTEM_AUDITOR);
    }

    private Mono<Void> activate(BootstrapAdmin bootstrap) {
        return accountRepository.findById(bootstrap.platformUserId())
                .switchIfEmpty(Mono.error(new IllegalStateException("Bootstrap account is missing")))
                .flatMap(account -> {
                    if (account.getUserType() != UserType.SYSTEM_ADMIN
                            || account.getAccountStatus() != AccountStatus.INACTIVE
                            || account.getRegistrationStatus() != RegistrationStatus.PENDING_VERIFICATION) {
                        return Mono.error(new IllegalStateException("Bootstrap account is not eligible for activation"));
                    }
                    return keycloakUserClient.updateUser(account.getKeycloakUserId(), null, null, null, true)
                            .then(Mono.defer(() -> {
                                account.setAccountStatus(AccountStatus.ACTIVE);
                                account.setRegistrationStatus(RegistrationStatus.COMPLETED);
                                return accountRepository.save(account);
                            }))
                            .then(Mono.defer(() -> store.markCompleted(bootstrap.id(), bootstrap.platformUserId())));
                });
    }
}
