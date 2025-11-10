import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
  inject,
} from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import {
  DashboardService,
  DashboardStats,
} from './service/dashboard.service';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-dashboard-admin',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard-admin.html',
  styleUrl: './dashboard-admin.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardAdmin implements OnInit {
  private router = inject(Router);
  private dashboardService = inject(DashboardService);
  private cdr = inject(ChangeDetectorRef);

  stats: DashboardStats | null = null;
  loading = false;
  error: string | null = null;

  ngOnInit(): void {
    // Appel asynchrone au chargement
    this.loadStats();
  }

  async loadStats(): Promise<void> {
    this.loading = true;
    this.error = null;
    this.cdr.markForCheck();

    try {
      this.stats = await firstValueFrom(
        this.dashboardService.getStats()
      );
    } catch (e) {
      console.error(e);
      this.error = "Erreur lors du chargement des statistiques.";
    } finally {
      this.loading = false;
      // Force la détection avec OnPush
      this.cdr.markForCheck();
    }
  }

  category() {
    this.router.navigate(['/admin/categories']);
  }

  equipments() {
    this.router.navigate(['/admin/equipments']);
  }

  rentals() {
    this.router.navigate(['/admin/rentals']);
  }
}
