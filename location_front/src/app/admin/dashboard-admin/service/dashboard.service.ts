import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, Observable, tap, catchError, of } from 'rxjs';
import { AuthService } from '../../../login/service/AuthService';

export interface DashboardStats {
  totalCategories: number;
  totalEquipments: number;
  totalRentalsPending: number;
  totalRentalsFinished: number;
}

@Injectable({
  providedIn: 'root'
})
export class DashboardService {

  private apiUrl = 'http://localhost:8080/api/dashboard/stats';
  private http = inject(HttpClient);
  private auth = inject(AuthService);

  private statsSubject = new BehaviorSubject<DashboardStats | null>(null);
  stats$ = this.statsSubject.asObservable();

  private loaded = false;

  private getAuthOptions() {
    const token = this.auth.getToken();
    return token ? {
      headers: new HttpHeaders({
        Authorization: `Bearer ${token}`
      })
    } : {};
  }

  /**
   * Récupère les statistiques globales du tableau de bord
   */
  getStats(forceRefresh = false): Observable<DashboardStats | null> {
    const token = this.auth.getToken();

    if (!token) {
      this.statsSubject.next(null);
      this.loaded = false;
      return of(null);
    }

    if (this.loaded && !forceRefresh) {
      return of(this.statsSubject.value);
    }

    return this.http.get<DashboardStats>(this.apiUrl, this.getAuthOptions()).pipe(
      tap(stats => {
        this.statsSubject.next(stats);
        this.loaded = true;
      }),
      catchError(err => {
        if (err.status === 401) {
          this.statsSubject.next(null);
          this.loaded = false;
          this.auth.logout();
        }
        throw err;
      })
    );
  }

  /**
   * Force le rechargement des statistiques depuis le backend
   */
  refresh() {
    this.loaded = false;
    this.getStats(true).subscribe();
  }
}
