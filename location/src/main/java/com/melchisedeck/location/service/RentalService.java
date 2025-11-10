package com.melchisedeck.location.service;

import com.melchisedeck.location.api.dto.RentalCreateRequest;
import com.melchisedeck.location.domain.Equipment;
import com.melchisedeck.location.domain.Rental;
import com.melchisedeck.location.domain.RentalItem;
import com.melchisedeck.location.domain.RentalStatus;
import com.melchisedeck.location.repository.EquipmentRepository;
import com.melchisedeck.location.repository.RentalRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
@RequiredArgsConstructor
public class RentalService {

    private final EquipmentRepository equipmentRepo;
    private final RentalRepository rentalRepo;

    /**
     * Création d’une location :
     * - Vérifie uniquement le stock disponible (pas de contrôle par date).
     * - Ne décrémente pas le stock ici, seulement à la CONFIRMATION.
     */
    @Transactional
    public Rental createRental(Long userId, RentalCreateRequest req) {
        if (req.startDate().isAfter(req.endDate())) {
            throw new IllegalArgumentException("La date de début ne peut pas être après la date de fin.");
        }

        long days = Math.max(1, ChronoUnit.DAYS.between(req.startDate(), req.endDate()));

        Rental rental = Rental.builder()
                .userId(userId)
                .startDate(req.startDate())
                .endDate(req.endDate())
                .status(RentalStatus.EN_ATTENTE)
                .total(BigDecimal.ZERO)
                .build();

        BigDecimal total = BigDecimal.ZERO;

        for (RentalCreateRequest.Item it : req.items()) {
            Equipment eq = equipmentRepo.findById(it.equipmentId())
                    .orElseThrow(() -> new IllegalArgumentException("Équipement introuvable: " + it.equipmentId()));

            int q = it.quantity();
            if (q <= 0) {
                throw new IllegalArgumentException("Quantité invalide pour '" + eq.getName() + "'.");
            }

            int available = eq.getAvailableQuantity() == null ? 0 : eq.getAvailableQuantity();
            if (available < q) {
                throw new IllegalArgumentException(
                        "Stock insuffisant pour '" + eq.getName()
                                + "' (disponible: " + available + ", demandé: " + q + ")."
                );
            }

            BigDecimal unit = eq.getPricePerDay();
            BigDecimal line = unit
                    .multiply(BigDecimal.valueOf(days))
                    .multiply(BigDecimal.valueOf(q));

            RentalItem item = RentalItem.builder()
                    .rental(rental)
                    .equipment(eq)
                    .quantity(q)
                    .unitPricePerDay(unit)
                    .lineTotal(line)
                    .startDate(req.startDate())
                    .endDate(req.endDate())
                    .build();

            rental.getItems().add(item);
            total = total.add(line);
        }

        rental.setTotal(total);
        Rental saved = rentalRepo.save(rental);
        // Pré-charger pour la sérialisation JSON
        saved.getItems().forEach(i -> i.getEquipment().getId());
        return saved;
    }

    @Transactional
    public List<Rental> listMyRentals(Long userId){
        List<Rental> rentals = rentalRepo.findByUserIdOrderByCreatedAtDesc(userId);
        rentals.forEach(r -> r.getItems().forEach(i -> i.getEquipment().getId()));
        return rentals;
    }

    @Transactional
    public List<Rental> listAll() {
        List<Rental> rentals = rentalRepo.findAllByOrderByCreatedAtDesc();
        rentals.forEach(r -> r.getItems().forEach(i -> i.getEquipment().getId()));
        return rentals;
    }

    /** Remet le stock à la normale pour une location donnée. */
    private void restoreStock(Rental r) {
        r.getItems().forEach(item -> {
            Equipment eq = item.getEquipment();
            int available = eq.getAvailableQuantity() == null ? 0 : eq.getAvailableQuantity();
            eq.setAvailableQuantity(available + item.getQuantity());
            equipmentRepo.save(eq);
        });
    }

    /**
     * Gestion des statuts + stock :
     * - EN_ATTENTE -> CONFIRMEE : vérifie le stock, puis décrémente.
     * - CONFIRMEE -> ANNULEE : restitue le stock.
     * - CONFIRMEE -> TERMINEE : restitue le stock.
     * - autres transitions : pas d’impact sur le stock.
     */
    @Transactional
    public Rental updateStatus(Long rentalId, RentalStatus newStatus){
        Rental r = rentalRepo.findById(rentalId)
                .orElseThrow(() -> new IllegalArgumentException("Location introuvable"));

        RentalStatus oldStatus = r.getStatus();
        if (oldStatus == newStatus) {
            r.getItems().forEach(i -> i.getEquipment().getId());
            return r;
        }

        // EN_ATTENTE -> CONFIRMEE : contrôle stock + décrément
        if (newStatus == RentalStatus.CONFIRMEE && oldStatus != RentalStatus.CONFIRMEE) {
            r.getItems().forEach(item -> {
                Equipment eq = item.getEquipment();

                int available = eq.getAvailableQuantity() == null ? 0 : eq.getAvailableQuantity();
                if (available < item.getQuantity()) {
                    throw new IllegalArgumentException(
                            "Stock insuffisant pour '" + eq.getName() + "' (disponible: " + available
                                    + ", requis: " + item.getQuantity() + ")."
                    );
                }

                eq.setAvailableQuantity(available - item.getQuantity());
                equipmentRepo.save(eq);
            });
        }

        // CONFIRMEE -> ANNULEE ou TERMINEE : restituer le stock
        if (oldStatus == RentalStatus.CONFIRMEE &&
                (newStatus == RentalStatus.ANNULEE || newStatus == RentalStatus.TERMINEE)) {
            restoreStock(r);
        }

        r.setStatus(newStatus);
        r.getItems().forEach(i -> i.getEquipment().getId());
        return r;
    }

    /**
     * Auto-clôture quotidienne :
     * - Chaque nuit à 02:00, toutes les locations CONFIRMEE dont la fin est < aujourd'hui
     *   passent à TERMINEE et le stock est restauré.
     * - Ça permet qu’APRÈS la fin de date, le matériel redevienne louable.
     */
    @Transactional
    @Scheduled(cron = "0 0 2 * * *") // 02:00 tous les jours
    public void autocloseEndedRentals() {
        LocalDate today = LocalDate.now();
        List<Rental> toClose = rentalRepo.findConfirmedEnded(today);
        // findConfirmedEnded(today) doit retourner les rentals:
        // status = CONFIRMEE ET endDate < today (ou <= selon ta logique métier)

        for (Rental r : toClose) {
            // On remet le stock
            restoreStock(r);
            // Puis on met le statut à TERMINEE
            r.setStatus(RentalStatus.TERMINEE);
        }
    }
}
