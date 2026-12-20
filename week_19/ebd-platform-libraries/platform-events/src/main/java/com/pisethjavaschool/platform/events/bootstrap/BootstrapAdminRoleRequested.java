package com.pisethjavaschool.platform.events.bootstrap;

import java.time.Instant;
import java.util.UUID;

public record BootstrapAdminRoleRequested(
		UUID eventId, 
		UUID bootstrapId, 
		UUID platformUserId, 
		Instant occurredAt) {}
