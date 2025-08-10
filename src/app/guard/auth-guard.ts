import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../core/service/auth.service';

export const authGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  console.log('AuthGuard running...');
  console.log('isLoggedIn:', auth.isLoggedIn());
  console.log('token:', auth.getToken());
  console.log('isExpired:', auth.isTokenExpired());

  // ✅ 1. Already logged in via signal
  if (auth.isLoggedIn()) {
    return true;
  }

  // ✅ 2. Check token in localStorage
  const token = auth.getToken();
  if (token && !auth.isTokenExpired()) {
    // ✅ 3. Refresh if near expiry
    if (auth.isTokenNearExpiry()) {
      console.log('Refreshing token...');
      await firstValueFrom(auth.refreshToken());
    }
    return true;
  }

  // ❌ 4. No valid session → redirect
  await router.navigate(['/auth']);
  return false;
};
