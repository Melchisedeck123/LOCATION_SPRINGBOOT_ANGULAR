package com.melchisedeck.location.api;

import com.melchisedeck.location.api.dto.RentalCreateRequest;
import com.melchisedeck.location.api.dto.RentalResponse;
import com.melchisedeck.location.auth.AppUserRepository;
import com.melchisedeck.location.domain.Rental;
import com.melchisedeck.location.domain.RentalStatus;
import com.melchisedeck.location.service.RentalService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/rentals")
@RequiredArgsConstructor
public class RentalController {

    private final RentalService rentalService;
    private final AppUserRepository userRepository;

    /** crée une location pour l'utilisateur courant */
    @PostMapping
    @PreAuthorize("hasAnyRole('USER','ADMIN')")
    public RentalResponse create(@RequestBody @Valid RentalCreateRequest req, Principal principal){
        String username = principal.getName();
        Long userId = userRepository.findByUsername(username)
                .map(u -> u.getId())
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur introuvable: " + username));
        Rental rental = rentalService.createRental(userId, req);
        return RentalResponse.from(rental);  // ← Conversion en DTO
    }

    /** mes locations */
    @GetMapping("/me")
    @PreAuthorize("hasAnyRole('USER','ADMIN')")
    public List<RentalResponse> myRentals(Principal principal){
        String username = principal.getName();
        Long userId = userRepository.findByUsername(username)
                .map(u -> u.getId())
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur introuvable: " + username));
        return rentalService.listMyRentals(userId).stream()
                .map(RentalResponse::from)  // ← Conversion en DTO
                .collect(Collectors.toList());
    }

    /** admin : toutes les locations */
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN')")
    public List<RentalResponse> all(){
        return rentalService.listAll().stream()
                .map(RentalResponse::from)  // ← Conversion en DTO
                .collect(Collectors.toList());
    }

    /** admin : changer le statut */
    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN')")
    public RentalResponse updateStatus(@PathVariable Long id, @RequestParam RentalStatus status){
        Rental rental = rentalService.updateStatus(id, status);
        return RentalResponse.from(rental);  // ← Conversion en DTO
    }
}