import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, Observable, of, tap, catchError } from 'rxjs';
import { AuthService } from '../../login/service/AuthService';

const API_BASE_URL = 'http://localhost:8080/api';

export interface EquipmentCategory {
  id: number;
  name: string;
}

export interface Equipment {
  id: number;
  name: string;
  description?: string;
  pricePerDay: number;
  photoUrl?: string;
  availableQuantity: number;
  category: EquipmentCategory;
}

@Injectable({
  providedIn: 'root',
})
export class EquipmentsService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private readonly apiUrl = `${API_BASE_URL}/equipments`;

  private equipmentsSubject = new BehaviorSubject<Equipment[]>([]);
  equipments$ = this.equipmentsSubject.asObservable();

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

  /**
   * Récupère tous les équipements
   * Met à jour le BehaviorSubject automatiquement
   */
  getAll(forceRefresh = false): Observable<Equipment[]> {
    const token = this.auth.getToken();

    if (!token) {
      this.equipmentsSubject.next([]);
      this.loaded = false;
      return of([]);
    }

    // Si déjà chargé et pas de refresh → utilise le cache
    if (this.loaded && !forceRefresh) {
      return of(this.equipmentsSubject.value);
    }

    return this.http.get<Equipment[]>(this.apiUrl, this.getAuthOptions()).pipe(
      tap((equipments) => {
        this.equipmentsSubject.next(equipments);
        this.loaded = true;
      }),
      catchError((err) => {
        if (err.status === 401) {
          this.auth.logout();
          this.equipmentsSubject.next([]);
          this.loaded = false;
        }
        throw err;
      })
    );
  }

  refresh() {
    this.loaded = false;
    this.getAll(true).subscribe();
  }
}
