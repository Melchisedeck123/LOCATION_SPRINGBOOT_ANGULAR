package com.melchisedeck.location.api.dto;

import jakarta.validation.constraints.Email;

public record UpdateUserRequest(
        String username,
        @Email String email,
        String password
) {}