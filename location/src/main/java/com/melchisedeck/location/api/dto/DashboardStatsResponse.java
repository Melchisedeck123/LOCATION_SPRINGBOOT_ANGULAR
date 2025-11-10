package com.melchisedeck.location.api.dto;

import lombok.Builder;

@Builder
public record DashboardStatsResponse(
        long totalCategories,
        long totalEquipments,
        long totalRentalsPending,   // EN_ATTENTE
        long totalRentalsFinished   // TERMINEE
) {}
