package com.melchisedeck.location.api.dto;

import com.melchisedeck.location.auth.AppUser;

public record UserSummary(
        Long id,
        String username,
        String email,
        String role
) {
    public static UserSummary from(AppUser u) {
        return new UserSummary(u.getId(), u.getUsername(), u.getEmail(), u.getRole().name());
    }
}
