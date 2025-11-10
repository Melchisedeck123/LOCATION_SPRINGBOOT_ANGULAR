// src/app/admin/rentals-admin/rentals-admin.ts
import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule, NgIf, NgFor, DatePipe, CurrencyPipe, NgClass } from '@angular/common';
import { RentalService, RentalResponse, RentalStatus } from './service/rental.service';
import { AuthService } from '../../login/service/AuthService';
import { Router } from '@angular/router';

@Component({
  selector: 'app-rentals-admin',
  standalone: true,
  imports: [CommonModule, NgIf, NgFor, DatePipe, CurrencyPipe, NgClass],
  templateUrl: './rentals-admin.html',
  styleUrls: ['./rentals-admin.css'],
})
export class RentalsAdmin implements OnInit {

  rentals: RentalResponse[] = [];
  loading = false;
  error: string | null = null;

  constructor(
    private rentalService: RentalService,
    private cdr: ChangeDetectorRef       
  ) {}

  private router = inject(Router);
  private auth = inject(AuthService);

  ngOnInit(): void {
    console.log('🔑 Token:', this.auth.getToken());
    console.log('👤 Role:', this.auth.getRole());
    console.log('✅ IsAdmin:', this.auth.isAdmin());
    this.loadRentals();
  }

  retour(){
    this.router.navigate(['/admin/dashboard']);
  }

  loadRentals(): void {
    this.loading = true;
    this.error = null;

    this.rentalService.getAllRentals().subscribe({
      next: (data) => {
        console.log('📥 rentals reçues', data);
        this.rentals = data;
        this.loading = false;

        // ✅ force Angular à rafraîchir l’UI maintenant
        this.cdr.detectChanges();      // ou this.cdr.markForCheck();
      },
      error: (err) => {
        console.error(err);
        this.error = 'Impossible de charger les locations.';
        this.loading = false;

        // et on force aussi en cas d’erreur
        this.cdr.detectChanges();
      }
    });
  }

  /**
   * Changer le statut d'une location
   */
  changeStatus(rental: RentalResponse, status: RentalStatus): void {
    if (rental.status === status) {
      return;
    }

    this.rentalService.updateStatus(rental.id, status).subscribe({
      next: (updated) => {
        const index = this.rentals.findIndex(r => r.id === rental.id);
        if (index !== -1) {
          this.rentals[index] = updated;
        }

        // ✅ on force la mise à jour après le changement de statut
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        this.error = `Impossible de changer le statut de la location #${rental.id}.`;

        this.cdr.detectChanges();
      }
    });
  }

  /**
   * Classe CSS du badge de statut
   */
  getStatusBadgeClass(status: RentalStatus): string {
    switch (status) {
      case 'EN_ATTENTE':
        return 'bg-yellow-900 text-yellow-300';
      case 'CONFIRMEE':
        return 'bg-teal-900 text-teal-300';
      case 'TERMINEE':
        return 'bg-gray-700 text-gray-200';
      case 'ANNULEE':
        return 'bg-red-900 text-red-300';
      default:
        return 'bg-gray-800 text-gray-200';
    }
  }
}
