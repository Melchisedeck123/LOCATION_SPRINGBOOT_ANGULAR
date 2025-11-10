package com.melchisedeck.location.api.dto;

import com.melchisedeck.location.domain.Equipment;

import java.math.BigDecimal;

public record EquipmentSummary(
        Long id,
        String name,
        BigDecimal pricePerDay
) {
    public static EquipmentSummary from(Equipment equipment) {
        return new EquipmentSummary(
                equipment.getId(),
                equipment.getName(),  // Ajustez selon vos champs
                equipment.getPricePerDay()
        );
    }
}