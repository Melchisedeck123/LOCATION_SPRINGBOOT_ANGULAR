package com.melchisedeck.location.api.dto;

import jakarta.validation.constraints.*;
import java.time.LocalDate;
import java.util.List;

public record RentalCreateRequest(
        @NotNull LocalDate startDate,
        @NotNull LocalDate endDate,
        @NotEmpty List<Item> items
) {
    public record Item(@NotNull Long equipmentId, @Positive int quantity) {}
}
