import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { RegisterService } from './service/RegisterService';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './register.html',
  styleUrls: ['./register.css'],
})
export class Register {
  private router = inject(Router);
  private fb = inject(FormBuilder);
  private registerService = inject(RegisterService);

  loading = false;
  error: string | null = null;

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    username: ['', [Validators.required]],
    password: ['', [Validators.required, Validators.minLength(4)]],
    terms: [false, [Validators.requiredTrue]]
  });

  connect() {
    this.router.navigate(['/login']);
  }

  terms(){
    this.router.navigate(['/terms'])
  }

  onSubmit() {
    this.error = null;

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    const { email, username, password } = this.form.getRawValue();

    this.registerService.register(username, email, password).subscribe({
      next: () => {
        // Inscription + token OK => redirection (par ex. vers la home)
        this.router.navigate(['/']);
      },
      error: (err) => {
        if (err?.error?.error) {
          // message renvoyé par ton backend (Nom d'utilisateur déjà utilisé, etc.)
          this.error = err.error.error;
        } else {
          this.error = "Impossible de créer le compte. Réessayez.";
        }
        this.loading = false;
      },
      complete: () => {
        this.loading = false;
      }
    });
  }
}
