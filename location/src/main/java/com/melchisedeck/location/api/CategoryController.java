package com.melchisedeck.location.api;

import com.melchisedeck.location.domain.Category;
import com.melchisedeck.location.service.CatalogService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
@RequiredArgsConstructor
public class CategoryController {

    private final CatalogService catalog;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<Category> list() {
        return catalog.listCategories();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Category getById(@PathVariable Long id) {
        return catalog.getCategory(id);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public Category create(@RequestBody @Valid Category c) {
        return catalog.createCategory(c);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Category update(@PathVariable Long id, @RequestBody @Valid Category updated) {
        Category existing = catalog.getCategory(id);
        existing.setName(updated.getName());
        existing.setDescription(updated.getDescription());
        return catalog.createCategory(existing); // réutilise save()
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public void delete(@PathVariable Long id) {
        catalog.deleteCategory(id);
    }
}
