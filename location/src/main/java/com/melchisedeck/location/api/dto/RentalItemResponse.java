package com.melchisedeck.location.api.dto;

import com.melchisedeck.location.domain.RentalItem;

import java.math.BigDecimal;
import java.time.LocalDate;

public record RentalItemResponse(
        Long id,
        EquipmentSummary equipment,
        Integer quantity,
        BigDecimal unitPricePerDay,
        BigDecimal lineTotal,
        LocalDate startDate,
        LocalDate endDate
) {
    public static RentalItemResponse from(RentalItem item) {
        return new RentalItemResponse(
                item.getId(),
                EquipmentSummary.from(item.getEquipment()),
                item.getQuantity(),
                item.getUnitPricePerDay(),
                item.getLineTotal(),
                item.getStartDate(),
                item.getEndDate()
        );
    }
}