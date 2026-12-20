package com.pisethjavaschool.userservice.platformstaff.bootstrap;

import java.time.Duration;
import com.pisethjavaschool.platform.events.bootstrap.BootstrapAdminEventTopics;
import com.pisethjavaschool.platform.events.bootstrap.BootstrapAdminRoleAssigned;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;
import tools.jackson.databind.ObjectMapper;

@Component
@Slf4j
@ConditionalOnProperty(prefix = "bootstrap.admin", name = "enabled", havingValue = "true")
@RequiredArgsConstructor
public class BootstrapAdminKafkaListener {

    private final BootstrapAdminService service;
    private final ObjectMapper objectMapper;

    @KafkaListener(topics = BootstrapAdminEventTopics.ROLE_ASSIGNED,
            groupId = "user-service-bootstrap-admin-v1")
    public void onRoleAssigned(String payload) {
        var event = objectMapper.readValue(payload, BootstrapAdminRoleAssigned.class);
        service.roleAssigned(event).block(Duration.ofSeconds(60));
        log.info("Bootstrap admin confirmation processed: bootstrapId={}, eventId={}",
                event.bootstrapId(), event.eventId());
    }
}
