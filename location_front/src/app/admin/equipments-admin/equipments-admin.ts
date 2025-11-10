import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { CategoryService, Category } from '../categories-admin/service/CategoryService';
import { CreateEquipmentDto, Equipment, EquipmentsService } from './service/EquipmentsService';

@Component({
  selector: 'app-equipments-admin',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './equipments-admin.html',
  styleUrls: ['./equipments-admin.css'],
})
export class EquipmentsAdmin implements OnInit {

  private fb = inject(FormBuilder);
  private equipmentsService = inject(EquipmentsService);
  private categoryService = inject(CategoryService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef); // 👈 pour forcer la détection de changement si besoin

  equipments: Equipment[] = [];
  categories: Category[] = [];

  loading = false;
  saving = false;
  error: string | null = null;

  showForm = false;
  editingId: number | null = null;
  selectedFile: File | null = null;

  searchTerm = '';

  form = this.fb.nonNullable.group({
    categoryId: [null as number | null, [Validators.required]],
    name: ['', [Validators.required]],
    pricePerDay: [0, [Validators.required, Validators.min(0)]],
    availableQuantity: [0, [Validators.required, Validators.min(0)]],
    description: ['']
  });

  ngOnInit(): void {
    this.loadCategories();
    this.loadEquipments();
  }

  /** Charge les catégories pour la liste déroulante */
  loadCategories() {
    this.categoryService.getAll().subscribe({
      next: (cats) => {
        this.categories = cats;
        this.cdr.detectChanges(); // 👈 au cas où tu es en zone-less
      },
      error: () => {
        // on ne bloque pas la page, mais on peut mettre un petit message plus tard
        this.cdr.detectChanges();
      }
    });
  }

  /** Charge la liste des équipements */
  loadEquipments() {
    this.loading = true;
    this.error = null;

    this.equipmentsService.getAll().subscribe({
      next: (data) => {
        this.equipments = data;
        this.loading = false;
        this.cdr.detectChanges(); // 👈 force la mise à jour de la vue
      },
      error: () => {
        this.error = 'Impossible de charger les équipements.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  /** Filtrage simple côté client sur le nom */
  get filteredEquipments(): Equipment[] {
    const term = this.searchTerm.toLowerCase().trim();
    if (!term) return this.equipments;
    return this.equipments.filter(e =>
      e.name.toLowerCase().includes(term)
    );
  }

  /** Afficher / cacher le formulaire */
  toggleForm() {
    this.showForm = !this.showForm;
    if (!this.showForm) {
      this.cancelEdit();
    }
  }

  /** Sélection du fichier photo */
  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) {
      this.selectedFile = null;
      return;
    }
    this.selectedFile = input.files[0];
  }

  /** Submit du formulaire (création ou mise à jour) */
  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving = true;
    this.error = null;

    const raw = this.form.getRawValue();
    const dto: CreateEquipmentDto = {
      categoryId: raw.categoryId!,
      name: raw.name,
      pricePerDay: raw.pricePerDay,
      description: raw.description || null,
      availableQuantity: raw.availableQuantity
    };

    // ➕ Création
    if (this.editingId === null) {
      this.equipmentsService.create(dto, this.selectedFile || undefined).subscribe({
        next: (eq) => {
          this.equipments.push(eq);
          this.resetForm();
          this.saving = false;
          this.showForm = false;
          this.cdr.detectChanges(); // 👈 actualise la liste immédiatement
        },
        error: () => {
          this.error = "Impossible de créer l'équipement.";
          this.saving = false;
          this.cdr.detectChanges();
        }
      });
    }
    // ✏️ Édition
    else {
      this.equipmentsService.update(this.editingId, dto, this.selectedFile || undefined).subscribe({
        next: (updated) => {
          const index = this.equipments.findIndex(e => e.id === updated.id);
          if (index !== -1) {
            this.equipments[index] = updated;
          }
          this.resetForm();
          this.editingId = null;
          this.saving = false;
          this.showForm = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.error = "Impossible de mettre à jour l'équipement.";
          this.saving = false;
          this.cdr.detectChanges();
        }
      });
    }
  }

  /** Lancement de l’édition */
  editEquipment(eq: Equipment) {
    this.editingId = eq.id ?? null;
    this.showForm = true;
    this.selectedFile = null; // on garde l’ancienne image si aucun nouveau fichier n’est choisi

    this.form.reset({
      categoryId: eq.categoryId,
      name: eq.name,
      pricePerDay: eq.pricePerDay,
      availableQuantity: eq.availableQuantity,
      description: eq.description ?? ''
    });
  }

  /** Annuler l’édition / création */
  cancelEdit() {
    this.editingId = null;
    this.resetForm();
  }

  resetForm() {
    this.selectedFile = null;
    this.form.reset();
    this.form.patchValue({
      categoryId: null,
      name: '',
      pricePerDay: 0,
      availableQuantity: 0,
      description: ''
    });
  }

  /** Suppression avec confirm() simple */
  deleteEquipment(eq: Equipment) {
    if (!eq.id) return;

    const ok = confirm(`Supprimer l'équipement "${eq.name}" ?`);
    if (!ok) return;

    this.equipmentsService.delete(eq.id).subscribe({
      next: () => {
        this.equipments = this.equipments.filter(e => e.id !== eq.id);
        this.cdr.detectChanges();
      },
      error: () => {
        this.error = "Impossible de supprimer cet équipement (peut-être lié à des locations).";
        this.cdr.detectChanges();
      }
    });
  }

  back() {
    this.router.navigate(['/admin/dashboard']);
  }
}
