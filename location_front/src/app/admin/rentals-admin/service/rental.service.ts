// src/app/admin/rentals-admin/service/rental.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from '../../../login/service/AuthService'; // adapte le chemin si besoin

// ⚠️ adapte-les à ton enum Java RentalStatus si différent
export type RentalStatus = 'EN_ATTENTE' | 'CONFIRMEE' | 'TERMINEE' | 'ANNULEE';

export interface EquipmentSummary {
  id: number;
  name: string;
  reference?: string | null;
}

export interface RentalItemResponse {
  id: number;
  equipment: EquipmentSummary;
  quantity: number;
  unitPricePerDay: number;
  lineTotal: number;
  startDate: string; // LocalDate → string
  endDate: string;
}

export interface RentalResponse {
  id: number;
  userId: number;
  startDate: string;
  endDate: string;
  status: RentalStatus;
  total: number;
  createdAt: string; // Instant → string ISO
  totalQuantity: number;
  items: RentalItemResponse[];
}

@Injectable({
  providedIn: 'root'
})
export class RentalService {

  private apiUrl = 'http://localhost:8080/api/rentals';

  constructor(
    private http: HttpClient,
    private auth: AuthService
  ) {}

  /** Construit les options HTTP avec le token JWT */
  private authOptions() {
    const token = this.auth.getToken(); // récupère depuis localStorage ("token")

    if (!token) {
      return {};
    }

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    console.log('📤 Headers envoyés:', headers.get('Authorization'));

    // juste comme ton EquipmentsService
    return { headers };
  }

  /** 📋 ADMIN : liste de toutes les locations (/api/rentals) */
  getAllRentals(): Observable<RentalResponse[]> {
    return this.http.get<RentalResponse[]>(this.apiUrl, this.authOptions());
  }

  /** 📋 USER/ADMIN : mes locations (/api/rentals/me) */
  getMyRentals(): Observable<RentalResponse[]> {
    return this.http.get<RentalResponse[]>(`${this.apiUrl}/me`, this.authOptions());
  }

  /** 🔁 ADMIN : changer le statut d’une location (/api/rentals/{id}/status?status=...) */
  updateStatus(id: number, status: RentalStatus): Observable<RentalResponse> {
    const url = `${this.apiUrl}/${id}/status?status=${status}`;
    return this.http.patch<RentalResponse>(url, null, this.authOptions());
  }
}
