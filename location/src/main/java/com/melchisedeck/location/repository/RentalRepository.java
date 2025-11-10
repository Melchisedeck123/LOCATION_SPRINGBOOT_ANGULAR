package com.melchisedeck.location.repository;

import com.melchisedeck.location.domain.Rental;
import com.melchisedeck.location.domain.RentalStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface RentalRepository extends JpaRepository<Rental, Long> {

    List<Rental> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<Rental> findAllByOrderByCreatedAtDesc();
    /** ajout : nombre total de locations d’un utilisateur */
    long countByUserId(Long userId);

    /** ajout : nombre de locations d’un utilisateur pour un statut donné */
    long countByUserIdAndStatus(Long userId, RentalStatus status);

    /** Strict : bloque si chevauchement avec TOUT sauf ANNULEE (pour la création si tu veux l’utiliser) */
    @Query("""
        SELECT CASE WHEN COUNT(ri) > 0 THEN TRUE ELSE FALSE END
        FROM RentalItem ri
        WHERE ri.equipment.id = :equipmentId
          AND ri.rental.status <> 'ANNULEE'
          AND (ri.startDate <= :endDate AND ri.endDate >= :startDate)
    """)
    boolean existsByEquipmentAndDateRange(
            @Param("equipmentId") Long equipmentId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );

    /** Strict + exclusion de soi : pour la confirmation, si besoin */
    @Query("""
        SELECT CASE WHEN COUNT(ri) > 0 THEN TRUE ELSE FALSE END
        FROM RentalItem ri
        WHERE ri.equipment.id = :equipmentId
          AND ri.rental.status <> 'ANNULEE'
          AND ri.rental.id <> :rentalId
          AND (ri.startDate <= :endDate AND ri.endDate >= :startDate)
    """)
    boolean existsOverlappingActiveExcludingRental(
            @Param("equipmentId") Long equipmentId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate,
            @Param("rentalId") Long rentalId
    );

    /** Somme des quantités CONFIRMEE sur une période pour un équipement */
    @Query("""
        SELECT COALESCE(SUM(ri.quantity), 0)
        FROM RentalItem ri
        WHERE ri.equipment.id = :equipmentId
          AND ri.rental.status = 'CONFIRMEE'
          AND (ri.startDate <= :endDate AND ri.endDate >= :startDate)
    """)
    int sumConfirmedQuantityForEquipmentAndPeriod(
            @Param("equipmentId") Long equipmentId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );

    /** Somme des quantités CONFIRMEE sur une période, en excluant une location donnée */
    @Query("""
        SELECT COALESCE(SUM(ri.quantity), 0)
        FROM RentalItem ri
        WHERE ri.equipment.id = :equipmentId
          AND ri.rental.status = 'CONFIRMEE'
          AND ri.rental.id <> :rentalId
          AND (ri.startDate <= :endDate AND ri.endDate >= :startDate)
    """)
    int sumConfirmedQuantityForEquipmentAndPeriodExcludingRental(
            @Param("equipmentId") Long equipmentId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate,
            @Param("rentalId") Long rentalId
    );

    /** Locations CONFIRMEE finies (à auto-clôturer) */
    @Query("""
        SELECT DISTINCT r FROM Rental r
        JOIN FETCH r.items i
        JOIN FETCH i.equipment e
        WHERE r.status = 'CONFIRMEE' AND r.endDate < :today
    """)
    List<Rental> findConfirmedEnded(@Param("today") LocalDate today);

    long countByStatus(RentalStatus status);
}
