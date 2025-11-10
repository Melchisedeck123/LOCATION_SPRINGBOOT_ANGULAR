package com.melchisedeck.location.service;

import com.melchisedeck.location.api.dto.DashboardStatsResponse;
import com.melchisedeck.location.domain.RentalStatus;
import com.melchisedeck.location.repository.CategoryRepository;
import com.melchisedeck.location.repository.EquipmentRepository;
import com.melchisedeck.location.repository.RentalRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final CategoryRepository categoryRepository;
    private final EquipmentRepository equipmentRepository;
    private final RentalRepository rentalRepository;

    public DashboardStatsResponse getStats() {
        long totalCategories = categoryRepository.count();
        long totalEquipments = equipmentRepository.count();
        long pending = rentalRepository.countByStatus(RentalStatus.EN_ATTENTE);
        long finished = rentalRepository.countByStatus(RentalStatus.TERMINEE);

        return DashboardStatsResponse.builder()
                .totalCategories(totalCategories)
                .totalEquipments(totalEquipments)
                .totalRentalsPending(pending)
                .totalRentalsFinished(finished)
                .build();
    }
}
