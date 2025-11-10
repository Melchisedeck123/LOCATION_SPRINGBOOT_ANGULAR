// src/app/rental/service/rental.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, Observable, of, tap, catchError, throwError } from 'rxjs';
import { AuthService } from '../../../login/service/AuthService';

const API_BASE_URL = 'http://localhost:8080/api';

export interface RentalItem {
  id: number;
  equipmentId: number;
  equipmentName: string;
  quantity: number;
  unitPricePerDay: number;
  lineTotal: number;
  startDate: string; // ISO date
  endDate: string;   // ISO date
}

export interface RentalModel {
  id: number;
  startDate: string; // ISO
  endDate: string;   // ISO
  status: string;    // EN_ATTENTE, CONFIRMEE, TERMINEE...
  total: number;
  createdAt: string; // ISO
  items: RentalItem[];
}

@Injectable({
  providedIn: 'root',
})
export class RentalService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);

  // Endpoint pour "mes locations"
  private readonly apiUrl = `${API_BASE_URL}/rentals/me`;

  private rentalsSubject = new BehaviorSubject<RentalModel[]>([]);
  rentals$ = this.rentalsSubject.asObservable();

  private loaded = false;

  private getAuthOptions() {
    const token = this.auth.getToken();
    return token
      ? {
          headers: new HttpHeaders({
            Authorization: `Bearer ${token}`,
          }),
        }
      : {};
  }

  getAll(forceRefresh = false): Observable<RentalModel[]> {
    const token = this.auth.getToken();

    if (!token) {
      // Normalement, on ne devrait jamais arriver ici grâce à AuthGuard
      return throwError(() => new Error('Utilisateur non authentifié.'));
    }

    if (this.loaded && !forceRefresh) {
      return of(this.rentalsSubject.value);
    }

    return this.http.get<RentalModel[]>(this.apiUrl, this.getAuthOptions()).pipe(
      tap((rentals) => {
        this.rentalsSubject.next(rentals);
        this.loaded = true;
      }),
      catchError((err) => {
        if (err.status === 401) {
          this.auth.logout();
          this.rentalsSubject.next([]);
          this.loaded = false;
        }
        return throwError(() => err);
      })
    );
  }

  refresh(): void {
    this.loaded = false;
    this.getAll(true).subscribe();
  }
}
