package com.pisethjavaschool.userservice.platformstaff.bootstrap;

import java.time.Duration;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.stereotype.Component;

@Component
@Slf4j
@RequiredArgsConstructor
@EnableConfigurationProperties(BootstrapAdminProperties.class)
@ConditionalOnProperty(prefix = "bootstrap.admin", name = "enabled", havingValue = "true")
public class BootstrapAdminRunner implements ApplicationRunner {

    private final BootstrapAdminService bootstrapService;
    private final BootstrapAdminProperties properties;

    @Override
    public void run(ApplicationArguments args) {
        log.info("Bootstrap admin enabled; checking persistent workflow state");
        try {
            bootstrapService.bootstrap(properties).block(Duration.ofSeconds(90));
            log.info("Bootstrap admin startup step finished; any pending role assignment will complete asynchronously");
        } catch (RuntimeException exception) {
            // Never log the configuration object or untrusted exception messages here.
            log.error("Bootstrap admin startup failed ({}); User Service will stop",
                    exception.getClass().getSimpleName());
            throw exception;
        }
    }
}