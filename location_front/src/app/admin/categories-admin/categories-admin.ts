import { Component, OnInit, inject, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { CategoryService, Category } from './service/CategoryService';
import Swal from 'sweetalert2';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-categories-admin',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './categories-admin.html',
  styleUrls: ['./categories-admin.css']
})
export class CategoriesAdmin implements OnInit, OnDestroy {

  private fb = inject(FormBuilder);
  private categoryService = inject(CategoryService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private destroy$ = new Subject<void>();

  categories: Category[] = [];
  loading = true;
  saving = false;
  error: string | null = null;
  editingId: number | null = null;

  form = this.fb.nonNullable.group({
    name: ['', [Validators.required]],
    description: ['']
  });

  ngOnInit(): void {
    // S'abonner au BehaviorSubject pour les mises à jour en temps réel
    this.categoryService.categories$
      .pipe(takeUntil(this.destroy$))
      .subscribe(cats => {
        this.categories = cats;
        this.loading = false;
        this.cdr.detectChanges();
      });

    // Charger les catégories depuis l'API
    this.loadCategories();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadCategories() {
    this.loading = true;
    this.error = null;

    this.categoryService.getAll().subscribe({
      next: () => {
        // Les données sont déjà mises à jour via categories$
        this.loading = false;
      },
      error: () => {
        this.error = "Impossible de charger les catégories.";
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving = true;
    this.error = null;
    const data: Category = this.form.getRawValue();

    if (this.editingId === null) {
      // Création
      this.categoryService.create(data).subscribe({
        next: (newCat) => {
          this.form.reset();
          this.saving = false;

          Swal.fire({
            icon: 'success',
            title: 'Catégorie créée',
            text: `"${newCat.name}" a été ajoutée avec succès.`,
            timer: 1500,
            showConfirmButton: false
          });
        },
        error: () => {
          this.error = "Impossible de créer la catégorie.";
          this.saving = false;
          this.cdr.detectChanges();
        }
      });
    } else {
      // Édition
      this.categoryService.update(this.editingId, data).subscribe({
        next: (updatedCat) => {
          this.cancelEdit();
          this.saving = false;

          Swal.fire({
            icon: 'success',
            title: 'Catégorie mise à jour',
            text: `"${updatedCat.name}" a été modifiée avec succès.`,
            timer: 1500,
            showConfirmButton: false
          });
        },
        error: () => {
          this.error = "Impossible de mettre à jour la catégorie.";
          this.saving = false;
          this.cdr.detectChanges();
        }
      });
    }
  }

  editCategory(cat: Category) {
    this.editingId = cat.id ?? null;
    this.form.patchValue({
      name: cat.name ?? '',
      description: cat.description ?? ''
    });
  }

  cancelEdit() {
    this.editingId = null;
    this.form.reset();
  }

  async deleteCategory(cat: Category) {
    if (!cat.id) return;

    const result = await Swal.fire({
      title: `Supprimer "${cat.name}" ?`,
      text: "Cette action est irréversible.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#e53e3e',
      cancelButtonColor: '#4a5568',
      confirmButtonText: 'Oui, supprimer',
      cancelButtonText: 'Annuler',
      background: '#1f2937',
      color: '#f9fafb'
    });

    if (result.isConfirmed) {
      this.categoryService.delete(cat.id).subscribe({
        next: () => {
          Swal.fire({
            icon: 'success',
            title: 'Supprimé !',
            text: `La catégorie "${cat.name}" a été supprimée.`,
            timer: 1500,
            showConfirmButton: false,
            background: '#1f2937',
            color: '#f9fafb'
          });
        },
        error: () => {
          Swal.fire({
            icon: 'error',
            title: 'Erreur',
            text: "Impossible de supprimer cette catégorie (peut-être liée à des équipements).",
            background: '#1f2937',
            color: '#f9fafb'
          });
        }
      });
    }
  }

  back() {
    this.router.navigate(['/admin/dashboard']);
  }

  refresh() {
    this.loading = true;
    this.categoryService.refresh();
  }

  trackById(index: number, cat: Category): number {
    return cat.id!;
  }
}