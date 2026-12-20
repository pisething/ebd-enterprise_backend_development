package com.pisethjavaschool.userservice.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.method.configuration.EnableReactiveMethodSecurity;
import org.springframework.security.config.web.server.ServerHttpSecurity;
import org.springframework.security.web.server.SecurityWebFilterChain;

import com.pisethjavaschool.platform.accesscontrol.client.AccessControlQueryClient;
import com.pisethjavaschool.platform.accesscontrol.client.enums.AccessScopeType;
import com.pisethjavaschool.platform.security.PlatformPermissionAuthorizationManager;

@Configuration
@EnableReactiveMethodSecurity
public class SecurityConfig {
    

	@Bean
	public SecurityWebFilterChain securityWebFilterChain(ServerHttpSecurity http,
	        AccessControlQueryClient accessControlClient) {
	    var systemAdmin = new PlatformPermissionAuthorizationManager(userId ->
	            accessControlClient.hasPermission(userId, "SYSTEM_CONFIGURE", AccessScopeType.GLOBAL, null));
	    return http
	            .csrf(ServerHttpSecurity.CsrfSpec::disable)
	            .authorizeExchange(exchange -> exchange
	                    .pathMatchers("/actuator/health", "/v3/api-docs/**", "/swagger-ui.html", "/swagger-ui/**").permitAll()
	                    .pathMatchers("/api/v1/register/business-owner/*/status").denyAll()
	                    .pathMatchers(
	                            "/api/v1/auth/**",
	                            "/api/v1/register/**"
	                    ).permitAll()
	                    .pathMatchers("/api/v1/platform-staff", "/api/v1/platform-staff/**").access(systemAdmin)
	                    .pathMatchers(HttpMethod.POST, "/api/v1/users", "/api/v1/users/**").access(systemAdmin)
	                    .pathMatchers(HttpMethod.PUT, "/api/v1/users/**").access(systemAdmin)
	                    .pathMatchers(HttpMethod.PATCH, "/api/v1/users/**").access(systemAdmin)
	                    .pathMatchers(HttpMethod.DELETE, "/api/v1/users/**").access(systemAdmin)
	                    .anyExchange().authenticated())
	            .oauth2ResourceServer(oauth2 -> oauth2.jwt(jwt -> {}))
	            .build();
	}
}
