package com.melchisedeck.location.api;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.Map;

/**
 * 🛡️ Gestion globale des exceptions REST.
 * Fournit des messages JSON clairs et cohérents pour toutes les erreurs.
 */
@RestControllerAdvice
public class ApiExceptionHandler {

    /**
     * 🧩 Gère les erreurs de validation @Valid (ex: champ manquant, format invalide, etc.)
     */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<?> handleValidation(MethodArgumentNotValidException ex) {
        var errors = ex.getBindingResult().getFieldErrors().stream()
                .collect(java.util.stream.Collectors.toMap(
                        fe -> fe.getField(),            // nom du champ
                        fe -> fe.getDefaultMessage(),   // message d'erreur
                        (a, b) -> a                    // garde le premier si doublon
                ));

        return ResponseEntity
                .badRequest()
                .body(Map.of(
                        "status", HttpStatus.BAD_REQUEST.value(),
                        "message", "Erreur de validation",
                        "errors", errors
                ));
    }

    /**
     * ⚠️ Gère les erreurs métier ou logiques (IllegalArgumentException).
     */
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<?> handleBadRequest(IllegalArgumentException ex) {
        return ResponseEntity
                .badRequest()
                .body(Map.of(
                        "status", HttpStatus.BAD_REQUEST.value(),
                        "error", ex.getMessage()
                ));
    }

    /**
     * 🔗 Gère les erreurs d’intégrité des données (clé étrangère, null interdit, etc.).
     * Fournit un message détaillé pour comprendre la cause exacte.
     */
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<?> handleConstraint(DataIntegrityViolationException ex) {
        String cause = ex.getMostSpecificCause() != null
                ? ex.getMostSpecificCause().getMessage()
                : ex.getMessage();

        return ResponseEntity
                .badRequest()
                .body(Map.of(
                        "status", HttpStatus.BAD_REQUEST.value(),
                        "error", "Erreur d’intégrité des données",
                        "details", cause
                ));
    }

    /**
     * 💥 Gère toutes les autres exceptions non prévues.
     */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<?> handleOthers(Exception ex) {
        return ResponseEntity
                .status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of(
                        "status", HttpStatus.INTERNAL_SERVER_ERROR.value(),
                        "message", "Erreur interne du serveur",
                        "error", ex.getMessage()
                ));
    }
}
