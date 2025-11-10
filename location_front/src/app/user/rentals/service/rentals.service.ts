import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Equipment } from '../../equipments/equipments.service';
import { AuthService } from '../../../login/service/AuthService';

const API_BASE_URL = 'http://localhost:8080/api';

export interface RentalCreateItem {
  equipmentId: number;
  quantity: number;
}

export interface RentalCreateRequest {
  startDate: string;   // format 'YYYY-MM-DD'
  endDate: string;
  items: RentalCreateItem[];
}

export interface RentalItemResponse {
  id: number;
  equipment: Equipment;         // ou un DTO plus léger si tu veux
  quantity: number;
  unitPricePerDay: number;
  lineTotal: number;
  startDate: string;
  endDate: string;
}

export interface RentalResponse {
  id: number;
  userId: number;
  startDate: string;
  endDate: string;
  status: 'EN_ATTENTE' | 'CONFIRMEE' | 'TERMINEE' | 'ANNULEE';
  total: number;
  createdAt: string;
  totalQuantity: number;
  items: RentalItemResponse[];
}

@Injectable({
  providedIn: 'root',
})
export class RentalService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private readonly apiUrl = `${API_BASE_URL}/rentals`;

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

  createRental(payload: RentalCreateRequest): Observable<RentalResponse> {
    return this.http.post<RentalResponse>(this.apiUrl, payload, this.getAuthOptions());
  }

  getMyRentals(): Observable<RentalResponse[]> {
    return this.http.get<RentalResponse[]>(`${this.apiUrl}/me`, this.getAuthOptions());
  }
}
