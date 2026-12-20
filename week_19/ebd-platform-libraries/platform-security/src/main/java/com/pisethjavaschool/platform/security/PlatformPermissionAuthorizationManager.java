package com.pisethjavaschool.platform.security;

import java.util.Objects;
import java.util.UUID;
import java.util.function.Function;
import org.springframework.security.authorization.AuthorizationDecision;
import org.springframework.security.authorization.AuthorizationResult;
import org.springframework.security.authorization.ReactiveAuthorizationManager;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.server.authorization.AuthorizationContext;
import reactor.core.publisher.Mono;

/** Authorizes the current platform identity using a service-owned permission check. */
public final class PlatformPermissionAuthorizationManager
        implements ReactiveAuthorizationManager<AuthorizationContext> {

    private final Function<UUID, Mono<Boolean>> permissionCheck;

    public PlatformPermissionAuthorizationManager(Function<UUID, Mono<Boolean>> permissionCheck) {
        this.permissionCheck = Objects.requireNonNull(permissionCheck);
    }

    @Override
    public Mono<AuthorizationResult> authorize(Mono<Authentication> authentication, AuthorizationContext context) {
        return CurrentUserSupport.currentPlatformUserId()
                .flatMap(permissionCheck)
                .<AuthorizationResult>map(AuthorizationDecision::new)
                .defaultIfEmpty(new AuthorizationDecision(false))
                .onErrorReturn(new AuthorizationDecision(false));
    }
}