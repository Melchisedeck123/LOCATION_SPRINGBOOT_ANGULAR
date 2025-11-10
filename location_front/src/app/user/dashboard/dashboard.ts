import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule, HttpHeaders } from '@angular/common/http';
import { AuthService } from '../../login/service/AuthService';
import { Router } from '@angular/router';

interface DashboardStats {
  username: string;
  activeRentals: number;     // EN_ATTENTE
  completedRentals: number;  // TERMINEE
  totalRentals: number;      // toutes les commandes
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, HttpClientModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {
  private router = inject(Router);

  stats?: DashboardStats;
  loading = false;
  error?: string;

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}
  private cdr = inject(ChangeDetectorRef);

  ngOnInit(): void {
    this.loading = true;

    const token = this.authService.getToken();

    if (!token) {
      this.error = 'Vous devez être connecté pour voir le tableau de bord.';
      this.loading = false;
      return;
    }

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    this.http.get<DashboardStats>('http://localhost:8080/api/dashboard', { headers })
      .subscribe({
        next: (data) => {
          this.stats = data;
          this.loading = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error(err);
          if (err.status === 401) {
            this.error = 'Non authentifié. Veuillez vous reconnecter.';
          } else if (err.status === 403) {
            this.error = 'Accès refusé (droits insuffisants).';
          } else {
            this.error = 'Impossible de charger le tableau de bord.';
          }
          this.loading = false;
          this.cdr.detectChanges();
        }
      });
  }

  catalogue(){
    this.router.navigate(['/user/equipments']);
  }
  rentals(){
    this.router.navigate(['/user/rentals']);
  }
  whatsapp(){
    const phone = '+261383769617'; 
    const message = encodeURIComponent('Bonjour ! J\'aimerai avoir de l\'aide sur MelchisedeckSono.rental');
    window.open(`https://wa.me/${phone}?text=${message}`, '_blank');
  }
}
