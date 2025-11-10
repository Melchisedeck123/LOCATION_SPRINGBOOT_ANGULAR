import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from '../../../login/service/AuthService'; // adapte le chemin si besoin

export interface Equipment {
  id?: number;
  name: string;
  pricePerDay: number;
  description?: string | null;
  photoUrl?: string | null;
  categoryId: number;
  categoryName?: string | null;
  availableQuantity: number;
}

export interface CreateEquipmentDto {
  categoryId: number;
  name: string;
  pricePerDay: number;
  description?: string | null;
  availableQuantity: number;
}

@Injectable({
  providedIn: 'root'
})
export class EquipmentsService {

  private apiUrl = 'http://localhost:8080/api/equipments';

  constructor(
    private http: HttpClient,
    private auth: AuthService
  ) {}

  /** Construit les options HTTP avec le token JWT */
  private authOptions() {
    const token = this.auth.getToken(); // récupère depuis localStorage
    if (!token) {
      return {};
    }

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    return { headers };
  }

  /** 📋 Liste de tous les équipements */
  getAll(): Observable<Equipment[]> {
    return this.http.get<Equipment[]>(this.apiUrl, this.authOptions());
  }

  /** ➕ Création d’un équipement (payload JSON + photo en multipart) */
  create(data: CreateEquipmentDto, photo?: File): Observable<Equipment> {
    const formData = new FormData();

    formData.append(
      'payload',
      new Blob([JSON.stringify(data)], { type: 'application/json' })
    );

    if (photo) {
      formData.append('photo', photo);
    }

    return this.http.post<Equipment>(this.apiUrl, formData, this.authOptions());
  }

  /** ✏️ Mise à jour d’un équipement */
  update(id: number, data: CreateEquipmentDto, photo?: File): Observable<Equipment> {
    const formData = new FormData();

    formData.append(
      'payload',
      new Blob([JSON.stringify(data)], { type: 'application/json' })
    );

    if (photo) {
      formData.append('photo', photo);
    }

    return this.http.put<Equipment>(`${this.apiUrl}/${id}`, formData, this.authOptions());
  }

  /** ❌ Suppression d’un équipement */
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, this.authOptions());
  }
}
