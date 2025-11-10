import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, Observable, tap, catchError, of } from 'rxjs';
import { AuthService } from '../../../login/service/AuthService';

export interface Category {
  id?: number;
  name: string;
  description?: string;
}

@Injectable({
  providedIn: 'root'
})
export class CategoryService {

  private apiUrl = 'http://localhost:8080/api/categories';
  private http = inject(HttpClient);
  private auth = inject(AuthService);

  private categoriesSubject = new BehaviorSubject<Category[]>([]);
  categories$ = this.categoriesSubject.asObservable();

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
   * Charge toutes les catégories depuis l'API
   * Met à jour automatiquement le BehaviorSubject
   */
  getAll(forceRefresh = false): Observable<Category[]> {
    const token = this.auth.getToken();

    // Si pas de token → retourne un tableau vide
    if (!token) {
      this.categoriesSubject.next([]);
      this.loaded = false;
      return of([]);
    }

    // Si déjà chargé et pas de forceRefresh → retourne le cache
    if (this.loaded && !forceRefresh) {
      return of(this.categoriesSubject.value);
    }

    // Charge depuis l'API
    return this.http.get<Category[]>(this.apiUrl, this.getAuthOptions()).pipe(
      tap(cats => {
        this.categoriesSubject.next(cats);
        this.loaded = true;
      }),
      catchError(err => {
        if (err.status === 401) {
          this.categoriesSubject.next([]);
          this.loaded = false;
          this.auth.logout();
        }
        throw err;
      })
    );
  }

  create(category: Category): Observable<Category> {
    return this.http.post<Category>(this.apiUrl, category, this.getAuthOptions()).pipe(
      tap(newCat => {
        const current = this.categoriesSubject.value;
        this.categoriesSubject.next([...current, newCat]);
      })
    );
  }

  update(id: number, category: Category): Observable<Category> {
    return this.http.put<Category>(`${this.apiUrl}/${id}`, category, this.getAuthOptions()).pipe(
      tap(updated => {
        const current = this.categoriesSubject.value;
        this.categoriesSubject.next(current.map(c => c.id === id ? updated : c));
      })
    );
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, this.getAuthOptions()).pipe(
      tap(() => {
        const current = this.categoriesSubject.value;
        this.categoriesSubject.next(current.filter(c => c.id !== id));
      })
    );
  }

  refresh() {
    this.loaded = false;
    this.getAll(true).subscribe();
  }
}