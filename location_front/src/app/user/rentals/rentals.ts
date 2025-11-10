import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Equipment, EquipmentsService } from '../equipments/equipments.service';
import { RentalService } from './service/rentals.service';

@Component({
  selector: 'app-rental-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './rentals.html',
  styleUrls: ['./rentals.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Rentals implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private rentalService = inject(RentalService);
  private equipmentsService = inject(EquipmentsService);
  private cdr = inject(ChangeDetectorRef);

  equipment: Equipment | null = null;

  startDate = '';
  endDate = '';
  quantity = 1;

  loading = false;
  submitting = false;
  error: string | null = null;
  successMessage: string | null = null;

  ngOnInit(): void {
    const equipmentId = Number(this.route.snapshot.queryParamMap.get('equipmentId'));
    if (!equipmentId) {
      this.error = 'Aucun matériel sélectionné.';
      this.cdr.markForCheck();
      return;
    }

    this.loading = true;
    this.cdr.markForCheck();

    // Option 1: si tu as un endpoint GET /api/equipments/{id}, utilise un service getById.
    // Ici, exemple simple : on recharge la liste et on cherche le bon équipement.
    this.equipmentsService.getAll(true).subscribe({
      next: (list) => {
        this.equipment = list.find((e) => e.id === equipmentId) || null;
        if (!this.equipment) {
          this.error = 'Matériel introuvable.';
        }
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('[RentalForm] erreur chargement équipement', err);
        this.error = 'Erreur lors du chargement du matériel.';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  get estimatedTotal(): number {
    if (!this.equipment || !this.startDate || !this.endDate || this.quantity <= 0) {
      return 0;
    }
    const start = new Date(this.startDate);
    const end = new Date(this.endDate);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) return 0;

    const diffMs = end.getTime() - start.getTime();
    const days = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));

    return this.equipment.pricePerDay * this.quantity * days;
  }

  submit(): void {
    if (!this.equipment) return;

    if (!this.startDate || !this.endDate) {
      this.error = 'Veuillez saisir les dates de début et de fin.';
      this.cdr.markForCheck();
      return;
    }

    if (this.quantity <= 0) {
      this.error = 'La quantité doit être supérieure à 0.';
      this.cdr.markForCheck();
      return;
    }

    this.error = null;
    this.successMessage = null;
    this.submitting = true;
    this.cdr.markForCheck();

    const payload = {
      startDate: this.startDate,
      endDate: this.endDate,
      items: [
        {
          equipmentId: this.equipment.id,
          quantity: this.quantity,
        },
      ],
    };

    this.rentalService.createRental(payload).subscribe({
      next: (res) => {
        this.submitting = false;
        this.successMessage = `Location créée (#${res.id}) avec statut ${res.status}.`;
        this.cdr.markForCheck();

        
        setTimeout(() => {
          this.router.navigate(['/user/rentals']);
        }, 3000);
      },
      error: (err) => {
        console.error('[RentalForm] erreur création location', err);
        this.submitting = false;
        this.error =
          err.error?.message ||
          "Erreur lors de la création de la location. Vérifiez les données.";
        this.cdr.markForCheck();
      },
    });
  }


  cancel(): void {
    this.router.navigate(['/equipments']); // ou '/'
  }
}
