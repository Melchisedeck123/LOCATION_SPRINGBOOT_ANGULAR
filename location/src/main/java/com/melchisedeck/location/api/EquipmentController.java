package com.melchisedeck.location.api;

import com.melchisedeck.location.api.dto.EquipmentCreateRequest;
import com.melchisedeck.location.api.dto.EquipmentResponse;
import com.melchisedeck.location.domain.Equipment;
import com.melchisedeck.location.service.CatalogService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/equipments")
@RequiredArgsConstructor
public class EquipmentController {

    private final CatalogService catalogService;

    /** ➕ Créer un équipement (avec photo) — inchangé */
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('ADMIN')")
    public Equipment create(
            @RequestPart("payload") @Valid EquipmentCreateRequest payload,
            @RequestPart(value = "photo", required = false) MultipartFile photo
    ) throws IOException {
        return catalogService.createEquipment(payload, photo);
    }

    /** 📋 Liste de tous les équipements */
    @GetMapping
    public List<EquipmentResponse> list() {
        return catalogService.listEquipments().stream()
                .map(e -> new EquipmentResponse(
                        e.getId(),
                        e.getName(),
                        e.getPricePerDay(),
                        e.getDescription(),
                        e.getPhotoUrl(),
                        e.getCategory() != null ? e.getCategory().getId() : null,
                        e.getCategory() != null ? e.getCategory().getName() : null,
                        e.getAvailableQuantity() // ✅ ajouté
                ))
                .toList();
    }

    /** 🔍 Récupérer un équipement par ID */
    @GetMapping("/{id}")
    public EquipmentResponse getById(@PathVariable Long id) {
        Equipment e = catalogService.getEquipmentById(id);
        return new EquipmentResponse(
                e.getId(),
                e.getName(),
                e.getPricePerDay(),
                e.getDescription(),
                e.getPhotoUrl(),
                e.getCategory() != null ? e.getCategory().getId() : null,
                e.getCategory() != null ? e.getCategory().getName() : null,
                e.getAvailableQuantity() // ✅ ajouté
        );
    }

    /** ✏️ Mettre à jour un équipement (avec photo) */
    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('ADMIN')")
    public EquipmentResponse update(
            @PathVariable Long id,
            @RequestPart("payload") @Valid EquipmentCreateRequest payload,
            @RequestPart(value = "photo", required = false) MultipartFile photo
    ) throws IOException {
        var e = catalogService.updateEquipment(id, payload, photo);
        return new EquipmentResponse(
                e.getId(),
                e.getName(),
                e.getPricePerDay(),
                e.getDescription(),
                e.getPhotoUrl(),
                e.getCategory() != null ? e.getCategory().getId() : null,
                e.getCategory() != null ? e.getCategory().getName() : null,
                e.getAvailableQuantity() // ✅ ajouté
        );
    }

    /** ❌ Supprimer un équipement (ADMIN) */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public void delete(@PathVariable Long id) {
        catalogService.deleteEquipment(id);
    }
}
