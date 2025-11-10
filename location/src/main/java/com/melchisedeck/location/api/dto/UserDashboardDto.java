package com.melchisedeck.location.api.dto;


import lombok.*;

import java.time.Instant;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserDashboardDto {

    private long activeRentals;       // Locations actives
    private long preReservedItems;    // Articles préréservés (en attente)
    private long totalOrders;         // Total de commandes (locations)
    private List<RecentActivityDto> recentActivities; // Dernières activités

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class RecentActivityDto {
        private Long rentalId;
        private String status;      // EN_ATTENTE, CONFIRMEE...
        private String message;     // "Commande #12 confirmée"
        private Instant createdAt;
    }
}