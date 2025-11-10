import { inject } from '@angular/core';
import { CanMatchFn, Router } from '@angular/router';
import { AuthService } from '../service/AuthService';

export const userGuard: CanMatchFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (typeof window === 'undefined') {
    return true;
  }

  if (!auth.isLoggedIn() || !auth.isUser()) {
    return router.createUrlTree(['/login']);
  }

  return true;
};
