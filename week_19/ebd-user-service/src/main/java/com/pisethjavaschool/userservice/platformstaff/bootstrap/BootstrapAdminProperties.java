package com.pisethjavaschool.userservice.platformstaff.bootstrap;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "bootstrap.admin")
public record BootstrapAdminProperties(String firstName, String lastName, String countryCode,
                                       String phoneNumber, String email, String password) {

    @Override
    public String toString() {
        return "BootstrapAdminProperties[credentials redacted]";
    }
}