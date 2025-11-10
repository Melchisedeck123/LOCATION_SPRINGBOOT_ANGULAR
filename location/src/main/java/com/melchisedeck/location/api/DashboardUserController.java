package com.melchisedeck.location.api;

import com.melchisedeck.location.api.dto.DashboardResponse;
import com.melchisedeck.location.auth.AppUserRepository;
import com.melchisedeck.location.domain.RentalStatus;
import com.melchisedeck.location.repository.RentalRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardUserController {

    private final RentalRepository rentalRepository;
    private final AppUserRepository userRepository;

    @GetMapping
    @PreAuthorize("hasAnyRole('USER','ADMIN')")
    public DashboardResponse getMyDashboard(Principal principal) {
        String username = principal.getName();

        Long userId = userRepository.findByUsername(username)
                .map(u -> u.getId())
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur introuvable: " + username));

        long active = rentalRepository.countByUserIdAndStatus(userId, RentalStatus.EN_ATTENTE);
        long completed = rentalRepository.countByUserIdAndStatus(userId, RentalStatus.TERMINEE);
        long total = rentalRepository.countByUserId(userId);

        return new DashboardResponse(
                username,
                active,
                completed,
                total
        );
    }
}
