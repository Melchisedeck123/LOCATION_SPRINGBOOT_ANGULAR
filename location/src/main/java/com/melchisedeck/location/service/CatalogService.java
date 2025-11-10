package com.melchisedeck.location.service;

import com.melchisedeck.location.api.dto.EquipmentCreateRequest;
import com.melchisedeck.location.domain.Category;
import com.melchisedeck.location.domain.Equipment;
import com.melchisedeck.location.files.FileStorageService;
import com.melchisedeck.location.repository.CategoryRepository;
import com.melchisedeck.location.repository.EquipmentRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CatalogService {

    private final CategoryRepository categoryRepo;
    private final EquipmentRepository equipmentRepo;
    private final FileStorageService storage;

    /* ====================  CATÉGORIES  ==================== */

    /** Créer ou modifier une catégorie */
    public Category createCategory(Category c) {
        return categoryRepo.save(c);
    }

    /** Liste de toutes les catégories */
    public List<Category> listCategories() {
        return categoryRepo.findAll();
    }

    /** Récupérer une catégorie par son ID */
    public Category getCategory(Long id) {
        return categoryRepo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Catégorie introuvable"));
    }

    /** Supprimer une catégorie */
    public void deleteCategory(Long id) {
        if (!categoryRepo.existsById(id)) {
            throw new IllegalArgumentException("Catégorie introuvable");
        }
        categoryRepo.deleteById(id);
    }

    /* ====================  ÉQUIPEMENTS  ==================== */

    /** Créer un équipement (avec photo) */
    @Transactional
    public Equipment createEquipment(EquipmentCreateRequest req, MultipartFile photo) throws IOException {
        Category cat = categoryRepo.findById(req.categoryId())
                .orElseThrow(() -> new IllegalArgumentException("Catégorie introuvable"));

        Equipment e = Equipment.builder()
                .category(cat)
                .name(req.name())
                .pricePerDay(req.pricePerDay())
                .description(req.description())
                .availableQuantity(req.availableQuantity())
                .build();

        String url = storage.save(photo);
        e.setPhotoUrl(url);

        return equipmentRepo.save(e);
    }

    /** Liste de tous les équipements */
    public List<Equipment> listEquipments() {
        return equipmentRepo.findAll();
    }

    /** Récupérer un équipement par son ID */
    public Equipment getEquipmentById(Long id) {
        return equipmentRepo.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Équipement introuvable"));
    }

    /** Mettre à jour un équipement */
    @Transactional
    public Equipment updateEquipment(Long id, EquipmentCreateRequest req, MultipartFile photo) throws IOException {
        Equipment existing = getEquipmentById(id);

        Category cat = categoryRepo.findById(req.categoryId())
                .orElseThrow(() -> new IllegalArgumentException("Catégorie introuvable"));

        existing.setCategory(cat);
        existing.setName(req.name());
        existing.setPricePerDay(req.pricePerDay());
        existing.setAvailableQuantity(req.availableQuantity());
        existing.setDescription(req.description());

        if (photo != null && !photo.isEmpty()) {
            String url = storage.save(photo);
            existing.setPhotoUrl(url);
        }

        return equipmentRepo.save(existing);
    }

    /** Supprimer un équipement */
    public void deleteEquipment(Long id) {
        if (!equipmentRepo.existsById(id)) {
            throw new IllegalArgumentException("Équipement introuvable");
        }
        equipmentRepo.deleteById(id);
    }
}
