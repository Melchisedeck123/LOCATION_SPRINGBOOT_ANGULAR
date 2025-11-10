package com.melchisedeck.location.api.dto;

import com.melchisedeck.location.domain.Rental;
import com.melchisedeck.location.domain.RentalItem;
import com.melchisedeck.location.domain.RentalStatus;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

public record RentalResponse(
        Long id,
        Long userId,
        LocalDate startDate,
        LocalDate endDate,
        RentalStatus status,
        BigDecimal total,
        Instant createdAt,
        Integer totalQuantity,               // ✅ nouveau champ
        List<RentalItemResponse> items
) {
    public static RentalResponse from(Rental rental) {
        int qty = rental.getItems() == null ? 0
                : rental.getItems().stream()
                .map(RentalItem::getQuantity)
                .reduce(0, Integer::sum);

        return new RentalResponse(
                rental.getId(),
                rental.getUserId(),
                rental.getStartDate(),
                rental.getEndDate(),
                rental.getStatus(),
                rental.getTotal(),
                rental.getCreatedAt(),
                qty,                           // ✅ somme des quantités
                rental.getItems().stream()
                        .map(RentalItemResponse::from)
                        .collect(Collectors.toList())
        );
    }
}
