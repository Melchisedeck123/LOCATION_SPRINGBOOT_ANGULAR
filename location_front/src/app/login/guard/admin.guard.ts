import { inject } from '@angular/core';
import { CanMatchFn, Router } from '@angular/router';
import { AuthService } from '../service/AuthService';

export const adminGuard: CanMatchFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  // Côté serveur (SSR) → on laisse passer, le check se fera côté navigateur
  if (typeof window === 'undefined') {
    return true;
  }

  if (!auth.isLoggedIn() || !auth.isAdmin()) {
    return router.createUrlTree(['/login']);
  }

  return true;
};
