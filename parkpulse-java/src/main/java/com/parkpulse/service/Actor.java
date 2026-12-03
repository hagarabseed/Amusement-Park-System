package com.parkpulse.service;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

/** Who is performing the current request. */
final class Actor {
    private Actor() {}

    static String email() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return (auth != null && auth.getName() != null) ? auth.getName() : "system@parkpulse.com";
    }
}
