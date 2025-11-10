package com.melchisedeck.location.api.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record EquipmentCreateRequest(
        @NotNull Long categoryId,
        @NotBlank String name,
        @NotNull @Positive BigDecimal pricePerDay,
        String description,
        @NotNull @Min(0) Integer availableQuantity
) {}
