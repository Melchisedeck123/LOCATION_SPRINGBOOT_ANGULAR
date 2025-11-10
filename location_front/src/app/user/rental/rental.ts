// src/app/rental/rental.component.ts
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { RentalModel, RentalService } from './service/rental.service';

@Component({
  selector: 'app-rental',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './rental.html',
  styleUrls: ['./rental.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Rental implements OnInit {
  private router = inject(Router);
  private rentalService = inject(RentalService);
  private cdr = inject(ChangeDetectorRef);

  rentals: RentalModel[] | null = null;
  loading = true;
  error: string | null = null;

  ngOnInit(): void {
    this.loadRentals();
  }

  loadRentals(): void {
    this.loading = true;
    this.error = null;
    this.cdr.detectChanges();

    this.rentalService.getAll().subscribe({
      next: (data) => {
        this.rentals = data;
        console.log('[Rental] Rentals chargés :', this.rentals);
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('[Rental] Erreur de chargement :', err);
        this.error = 'Erreur lors du chargement de vos locations.';
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  goBack(): void {
    this.router.navigate(['/']);
  }

  getStatusClasses(status: string): string {
    switch (status) {
      case 'EN_ATTENTE':
        return 'bg-yellow-900 text-yellow-300';
      case 'CONFIRMEE':
      case 'EN_COURS':
        return 'bg-blue-900 text-blue-300';
      case 'TERMINEE':
        return 'bg-green-900 text-green-300';
      case 'ANNULEE':
        return 'bg-red-900 text-red-300';
      default:
        return 'bg-gray-700 text-gray-200';
    }
  }

  trackByRentalId(index: number, rental: RentalModel): number {
    return rental.id;
  }
}
