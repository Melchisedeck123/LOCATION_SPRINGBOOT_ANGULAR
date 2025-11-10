package com.melchisedeck.location.repository;

import com.melchisedeck.location.domain.RentalItem;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RentalItemRepository extends JpaRepository<RentalItem, Long> {
}
