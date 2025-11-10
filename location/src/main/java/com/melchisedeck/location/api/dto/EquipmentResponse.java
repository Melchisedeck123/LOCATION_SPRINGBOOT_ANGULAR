package com.melchisedeck.location.api.dto;

import java.math.BigDecimal;

public record EquipmentResponse(
        Long id,
        String name,
        BigDecimal pricePerDay,
        String description,
        String photoUrl,
        Long categoryId,
        String categoryName,
        Integer availableQuantity
) {}
