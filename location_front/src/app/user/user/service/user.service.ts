// src/app/services/auth.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface User {
  id: number;
  username: string;
  email: string;
  role: string;
}

export interface UpdateUserPayload {
  username?: string;
  email?: string;
  password?: string;
}

export interface UpdateUserResponse {
  message: string;
  token: string;
  user: User;
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private apiUrl = 'http://localhost:8080/api/auth'; 

  constructor(private http: HttpClient) {}

  // Récupère le token stocké (par ex. après login)
  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  /** 🔹 Récupère l'utilisateur connecté via /api/auth/me */
  getCurrentUser(): Observable<User> {
    const headers = this.getAuthHeaders();
    return this.http.get<User>(`${this.apiUrl}/me`, { headers });
  }

  updateCurrentUser(payload: UpdateUserPayload): Observable<UpdateUserResponse> {
    const headers = this.getAuthHeaders();
    return this.http.patch<UpdateUserResponse>(`${this.apiUrl}/me`, payload, { headers });
  }
}
