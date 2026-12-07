
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map, catchError, of } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  console.log('ADMIN GUARD: Started');
  console.log('ADMIN GUARD: Logged in:', auth.isLoggedIn());
  console.log('ADMIN GUARD: Cached user:', auth.getCurrentUserValue());

  if (!auth.isLoggedIn()) {
    console.log('ADMIN GUARD: No token');
    return router.createUrlTree(['/']);
  }

  return auth.ensureUserLoaded().pipe(
    map(user => {
      console.log('ADMIN GUARD: Loaded user:', user);
      console.log('ADMIN GUARD: isAdmin:', user?.isAdmin);

      return user?.isAdmin === true
        ? true
        : router.createUrlTree(['/']);
    }),
    catchError(error => {
      console.error('ADMIN GUARD ERROR:', error);
      return of(router.createUrlTree(['/']));
    })
  );
};
