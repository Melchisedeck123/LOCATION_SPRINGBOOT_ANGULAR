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
export class AuthService {

  private apiUrl = 'http://localhost:8080/api/auth'; // adapte selon ton backend

  constructor(private http: HttpClient) {}

  /** ✅ Sommes-nous dans le navigateur (et pas en SSR) ? */
  private isBrowser(): boolean {
    return typeof window !== 'undefined' && typeof window.document !== 'undefined';
  }

  /** ✅ Accès au localStorage uniquement si on est dans le navigateur */
  private getStorage(): Storage | null {
    if (!this.isBrowser()) {
      return null;
    }
    return window.localStorage;
  }

  /**
   * Envoie les identifiants au backend pour générer un JWT
   * et le stocke localement si la connexion réussit.
   */
  login(usernameOrEmail: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, {
      usernameOrEmail,
      password
    }).pipe(
      tap(response => {
        const storage = this.getStorage();
        if (storage) {
          storage.setItem('token', response.token);
        }
      })
    );
  }

  /** Vérifie si un utilisateur est connecté */
  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  /** Déconnexion */
  logout(): void {
    const storage = this.getStorage();
    if (storage) {
      storage.removeItem('token');
    }
  }

  /** Récupère le token JWT brut */
  getToken(): string | null {
    const storage = this.getStorage();
    if (!storage) return null;
    return storage.getItem('token');
  }

  /** 🔍 Decode le payload du JWT (partie du milieu) */
  private getPayload(): DecodedToken | null {
    const token = this.getToken();
    if (!token) return null;

    try {
      const payloadBase64 = token.split('.')[1];
      // JWT = base64url → on remplace les caractères spéciaux avant atob
      const base64 = payloadBase64.replace(/-/g, '+').replace(/_/g, '/');
      const json = atob(base64);
      return JSON.parse(json);
    } catch (e) {
      console.error('JWT invalide', e);
      return null;
    }
  }

  /** 🔹 Récupère le rôle depuis le JWT: "ADMIN" ou "USER" */
  getRole(): string | null {
    const payload = this.getPayload();
    return payload?.role ?? null;
  }

  /** Est-ce un admin ? */
  isAdmin(): boolean {
    return this.getRole() === 'ADMIN';
  }

  /** Est-ce un simple user ? */
  isUser(): boolean {
    return this.getRole() === 'USER';
  }

  /** (Optionnel) Récupérer le username (sub dans ton JWT) */
  getUsername(): string | null {
    const payload = this.getPayload();
    return payload?.sub ?? null;
  }
}
