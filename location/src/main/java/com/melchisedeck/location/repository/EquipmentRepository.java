package com.melchisedeck.location.repository;

import com.melchisedeck.location.domain.Equipment;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EquipmentRepository extends JpaRepository<Equipment, Long> {
    // count() vient déjà de JpaRepository
}
