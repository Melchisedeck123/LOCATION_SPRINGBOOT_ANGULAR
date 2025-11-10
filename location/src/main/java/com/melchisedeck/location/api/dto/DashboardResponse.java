package com.melchisedeck.location.api.dto;

public record DashboardResponse(
        String username,
        long activeRentals,
        long completedRentals,
        long totalRentals
) {}
