import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
  inject,
} from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Equipment, EquipmentsService } from './equipments.service';

@Component({
  selector: 'app-equipments',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './equipments.html',
  styleUrl: './equipments.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Equipments implements OnInit {
  private router = inject(Router);
  private equipmentsService = inject(EquipmentsService);
  private cdr = inject(ChangeDetectorRef);

  equipments: Equipment[] = [];
  filteredEquipments: Equipment[] = [];

  categories: string[] = [];
  searchTerm = '';
  selectedCategory = 'ALL';

  loading = false;
  error: string | null = null;

  // 👇 Base URL de ton backend pour les images
  private readonly backendBaseUrl = 'http://localhost:8080';

  ngOnInit(): void {
    this.loadEquipments();
  }

  /**
   * Charge la liste complète des équipements
   */
  loadEquipments(): void {
    this.loading = true;
    this.error = null;
    // ici c'est optionnel, juste pour afficher le spinner rapidement
    this.cdr.markForCheck();

    this.equipmentsService.getAll().subscribe({
      next: (data) => {
        this.equipments = data;
        this.buildCategories();
        this.applyFilters();

        this.loading = false;
        // 👉 On dit à Angular : “recalcule ce composant”
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('[Equipments] Erreur de chargement :', err);
        this.error = 'Erreur lors du chargement du catalogue.';
        this.loading = false;

        // 👉 idem en cas d’erreur
        this.cdr.markForCheck();
      },
    });
  }

  /**
   * Construit dynamiquement la liste des catégories depuis les équipements
   */
  private buildCategories(): void {
    const set = new Set<string>();
    this.equipments.forEach((eq) => {
      if (eq.category?.name) {
        set.add(eq.category.name);
      }
    });
    this.categories = Array.from(set).sort();
  }

  /**
   * Applique le filtre de recherche et de catégorie
   */
  private applyFilters(): void {
    const term = this.searchTerm.trim().toLowerCase();

    this.filteredEquipments = this.equipments.filter((eq) => {
      const matchesSearch =
        !term ||
        eq.name.toLowerCase().includes(term) ||
        (eq.description || '').toLowerCase().includes(term) ||
        (eq.category?.name || '').toLowerCase().includes(term);

      const matchesCategory =
        this.selectedCategory === 'ALL' ||
        eq.category?.name === this.selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }

  /**
   * Gère la recherche utilisateur (input)
   */
  onSearchChange(term: string): void {
    this.searchTerm = term;
    this.applyFilters();
    this.cdr.markForCheck();
  }

  /**
   * Gère le changement de catégorie
   */
  onCategoryChange(category: string): void {
    this.selectedCategory = category;
    this.applyFilters();
    this.cdr.markForCheck();
  }

  /**
   * Construit l’URL complète de la photo d’un équipement
   */
  getPhotoUrl(eq: Equipment): string | null {
    if (!eq.photoUrl) return null;

    if (eq.photoUrl.startsWith('http://') || eq.photoUrl.startsWith('https://')) {
      return eq.photoUrl;
    }

    if (eq.photoUrl.startsWith('/')) {
      return this.backendBaseUrl + eq.photoUrl;
    }

    return `${this.backendBaseUrl}/uploads/${eq.photoUrl}`;
  }

  /**
   * Retourne à la page précédente ou à la racine
   */
  goBack(): void {
    this.router.navigate(['/']);
  }

  /**
   * Action lorsqu’on clique sur “Louer ce matériel”
   */
  rentEquipment(eq: Equipment): void {
    console.log('Louer ce matériel :', eq);
    this.router.navigate(['user/rentals/new'], 
      { queryParams: { equipmentId: eq.id } });
  }
}
