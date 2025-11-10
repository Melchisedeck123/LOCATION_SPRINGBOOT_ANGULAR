package com.melchisedeck.location.repository;

import com.melchisedeck.location.domain.Category;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CategoryRepository extends JpaRepository<Category, Long> {
    // count() vient déjà de JpaRepository
}
