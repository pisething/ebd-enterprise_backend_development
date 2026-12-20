package com.pisethjavaschool.userservice.platformstaff.bootstrap;

import java.util.UUID;

public record BootstrapAdmin(UUID id, UUID platformUserId, BootstrapAdminStatus status) {}
