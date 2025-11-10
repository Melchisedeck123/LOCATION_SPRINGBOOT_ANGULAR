import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from './service/AuthService';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css'],
})
export class Login {
  private router = inject(Router);
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);

  loading = false;
  error: string | null = null;

  form = this.fb.nonNullable.group({
    usernameOrEmail: ['', [Validators.required]],
    password: ['', [Validators.required]],
  });

  constructor() {
    // 🔹 Si déjà connecté → redirection automatique
    if (this.auth.isLoggedIn()) {
      const role = this.auth.getRole();
      if (role === 'ADMIN') {
        this.router.navigate(['/admin']);
      } else if (role === 'USER') {
        this.router.navigate(['/user']);
      }
    }
  }

  register() {
    this.router.navigate(['/register']);
  }

  onSubmit() {
    this.error = null;

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    const { usernameOrEmail, password } = this.form.getRawValue();

    this.auth.login(usernameOrEmail, password).subscribe({
      next: () => {
        const role = this.auth.getRole();

        if (role === 'ADMIN') {
          this.router.navigate(['/admin']);
        } else if (role === 'USER') {
          this.router.navigate(['/user']);
        } else {
          this.router.navigate(['/login']);
        }
      },
      error: (err) => {
        if (err?.status === 401) {
          this.error = "Identifiants invalides.";
        } else {
          this.error = "Impossible de se connecter. Réessayez.";
        }
        this.loading = false;
      },
      complete: () => {
        this.loading = false;
      }
    });
  }
}
