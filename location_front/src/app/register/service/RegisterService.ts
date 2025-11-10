import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

interface AuthResponse {
  token: string;
}

interface DecodedToken {
  role?: string;
  sub?: string;
  iat?: number;
  exp?: number;
}

@Injectable({
  providedIn: 'root'
})
export class RegisterService {

  private apiUrl = 'http://localhost:8080/api/auth'; // ton backend Spring Boot

  constructor(private http: HttpClient) {}

  /**
   * Inscription d’un nouvel utilisateur
   */
  register(username: string, email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, {
      username,
      email,
      password
    }).pipe(
      tap(response => {
        // Stocke le JWT pour connecter automatiquement après inscription
        localStorage.setItem('token', response.token);
      })
    );
  }

  /** Récupère le token JWT brut */
  getToken(): string | null {
    return localStorage.getItem('token');
  }

  /** 🔍 Decode le payload du JWT */
  private getPayload(): DecodedToken | null {
    const token = this.getToken();
    if (!token) return null;

    try {
      const payloadBase64 = token.split('.')[1];
      const base64 = payloadBase64.replace(/-/g, '+').replace(/_/g, '/');
      const json = atob(base64);
      return JSON.parse(json);
    } catch (e) {
      console.error('JWT invalide', e);
      return null;
    }
  }

  /** Récupère le rôle après inscription */
  getRole(): string | null {
    const payload = this.getPayload();
    return payload?.role ?? null;
  }

  isAdmin(): boolean {
    return this.getRole() === 'ADMIN';
  }

  isUser(): boolean {
    return this.getRole() === 'USER';
  }
}
