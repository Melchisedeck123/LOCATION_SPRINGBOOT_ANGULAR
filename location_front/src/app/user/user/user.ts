// src/app/components/user/user.component.ts
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  User,
  UserService,
  UpdateUserPayload,
  UpdateUserResponse
} from './service/user.service';

@Component({
  selector: 'app-user',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './user.html',
  styleUrls: ['./user.css'],
})
export class UserComponent implements OnInit {
  user?: User;
  isLoading = true;
  isSaving = false;

  // champs du formulaire
  username = '';
  email = '';
  password = '';

  message = '';
  error = '';

  constructor(private authService: UserService) {}
  private cdr = inject(ChangeDetectorRef);

  ngOnInit(): void {
    this.authService.getCurrentUser().subscribe({
      next: (data) => {
        this.user = data;
        this.isLoading = false;
        this.username = data.username;
        this.email = data.email;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Erreur de récupération utilisateur', err);
        this.isLoading = false;
        this.error = "Impossible de charger le profil.";
        this.cdr.detectChanges();
      },
    });
  }

  onSubmit(): void {
    if (!this.user) return;

    this.isSaving = true;
    this.message = '';
    this.error = '';

    const payload: UpdateUserPayload = {
      username: this.username,
      email: this.email
    };

    // si password vide -> ne pas l'envoyer
    if (this.password.trim() !== '') {
      payload.password = this.password.trim();
    }

    this.authService.updateCurrentUser(payload).subscribe({
      next: (res: UpdateUserResponse) => {
        this.isSaving = false;
        this.message = res.message || 'Profil mis à jour avec succès ✅';

        this.user = res.user;

        if (res.token) {
          localStorage.setItem('token', res.token);
        }

        this.password = '';

        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Erreur de mise à jour', err);
        this.isSaving = false;
        this.error = "Erreur lors de la mise à jour du profil.";
        this.cdr.detectChanges();
      }
    });
  }
}