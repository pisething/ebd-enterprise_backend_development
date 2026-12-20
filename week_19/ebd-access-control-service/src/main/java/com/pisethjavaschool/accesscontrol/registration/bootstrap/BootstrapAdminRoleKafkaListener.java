package com.pisethjavaschool.accesscontrol.registration.bootstrap;

import java.time.Duration;
import com.pisethjavaschool.platform.events.bootstrap.BootstrapAdminEventTopics;
import com.pisethjavaschool.platform.events.bootstrap.BootstrapAdminRoleRequested;
import lombok.RequiredArgsConstructor;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;
import tools.jackson.databind.ObjectMapper;

@Component
@ConditionalOnProperty(prefix = "bootstrap.admin", name = "enabled", havingValue = "true")
@RequiredArgsConstructor
public class BootstrapAdminRoleKafkaListener {
    private final BootstrapAdminRoleConsumer consumer;
    private final ObjectMapper objectMapper;

    @KafkaListener(topics = BootstrapAdminEventTopics.ROLE_REQUESTED,
            groupId = "access-control-bootstrap-admin-v1")
    public void onRoleRequested(String payload) {
        consumer.process(objectMapper.readValue(payload, BootstrapAdminRoleRequested.class)).block(Duration.ofSeconds(60));
    }
}