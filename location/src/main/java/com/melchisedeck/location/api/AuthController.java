package com.melchisedeck.location.api;
import com.melchisedeck.location.api.dto.AuthRequest;
import com.melchisedeck.location.api.dto.AuthResponse;
import com.melchisedeck.location.api.dto.RegisterRequest;
import com.melchisedeck.location.api.dto.UpdateUserRequest;
import com.melchisedeck.location.auth.AppUser;
import com.melchisedeck.location.auth.AppUserRepository;
import com.melchisedeck.location.auth.Role;
import com.melchisedeck.location.security.JwtService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {


    private final AppUserRepository repository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;


    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest req) {

        if (repository.existsByUsername(req.username())) {
            return ResponseEntity
                    .badRequest()
                    .body(Map.of(
                            "status", 400,
                            "error", "Nom d'utilisateur déjà utilisé"
                    ));
        }

        if (repository.existsByEmail(req.email())) {
            return ResponseEntity
                    .badRequest()
                    .body(Map.of(
                            "status", 400,
                            "error", "Adresse e-mail déjà utilisée"
                    ));
        }

        AppUser user = new AppUser();
        user.setUsername(req.username());
        user.setEmail(req.email());
        user.setPassword(passwordEncoder.encode(req.password()));
        user.setRole(Role.USER);

        repository.save(user);

        String token = jwtService.generateToken(user);

        return ResponseEntity.ok(new AuthResponse(token));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody AuthRequest req) {
        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(req.usernameOrEmail(), req.password())
            );
        } catch (BadCredentialsException ex) {
            return ResponseEntity.status(401).build();
        }
        var user = repository.findByUsername(req.usernameOrEmail())
                .or(() -> repository.findByEmail(req.usernameOrEmail()))
                .orElseThrow();
        String token = jwtService.generateToken(user);
        return ResponseEntity.ok(new AuthResponse(token));
    }


    @GetMapping("/me")
    public ResponseEntity<?> me(@AuthenticationPrincipal AppUser user) {
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        return ResponseEntity.ok(Map.of(
                "id", user.getId(),
                "username", user.getUsername(),
                "email", user.getEmail(),
                "role", user.getRole()
        ));
    }

    @PatchMapping("/me")
    public ResponseEntity<?> updateMe(
            @AuthenticationPrincipal AppUser currentUser,
            @Valid @RequestBody UpdateUserRequest req
    ) {
        if (currentUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        AppUser user = repository.findById(currentUser.getId())
                .orElseThrow();

        // Changement du nom d'utilisateur
        if (req.username() != null && !req.username().isBlank()
                && !req.username().equals(user.getUsername())) {
            if (repository.existsByUsername(req.username())) {
                return ResponseEntity.badRequest().body(Map.of(
                        "status", 400,
                        "error", "Nom d'utilisateur déjà utilisé"
                ));
            }
            user.setUsername(req.username());
        }

        // Changement de l'email
        if (req.email() != null && !req.email().isBlank()
                && !req.email().equals(user.getEmail())) {
            if (repository.existsByEmail(req.email())) {
                return ResponseEntity.badRequest().body(Map.of(
                        "status", 400,
                        "error", "Adresse e-mail déjà utilisée"
                ));
            }
            user.setEmail(req.email());
        }

        // Changement du mot de passe — seulement s’il est fourni et non vide
        if (req.password() != null && !req.password().isBlank()) {
            user.setPassword(passwordEncoder.encode(req.password()));
        }

        repository.save(user);

        // Tu peux régénérer un nouveau token si tu veux (par ex. si username/email changés)
        String newToken = jwtService.generateToken(user);

        return ResponseEntity.ok(Map.of(
                "message", "Utilisateur mis à jour avec succès",
                "token", newToken,
                "user", Map.of(
                        "id", user.getId(),
                        "username", user.getUsername(),
                        "email", user.getEmail(),
                        "role", user.getRole()
                )
        ));
    }

    @GetMapping("/users")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getAllUsers() {
        var users = repository.findAll()
                .stream()
                .map(user -> Map.of(
                        "id", user.getId(),
                        "username", user.getUsername(),
                        "email", user.getEmail(),
                        "role", user.getRole()
                ))
                .toList();

        return ResponseEntity.ok(users);
    }
}