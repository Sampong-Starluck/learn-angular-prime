import {HttpInterceptorFn} from '@angular/common/http';
import {AuthService} from '../service/auth.service';
import {inject} from '@angular/core';
import {MessageService} from 'primeng/api';
import {DialogService} from 'primeng/dynamicdialog';
import {catchError, EMPTY, switchMap} from 'rxjs';
import {ReloginDialog} from '../../components/relogin-dialog/relogin-dialog';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const messageService = inject(MessageService);
  const dialogService = inject(DialogService);

  const token = auth.getToken();
  const expired = token != null && auth.isTokenExpired();
  const nearExpiry = token != null && auth.isTokenNearExpiry();
  const idle = auth.getIdleState() === 'idle';

  console.log('[AuthInterceptor]', { token, expired, nearExpiry, idle });

  // Token expired
  if (expired) {
    if (idle) {
      console.warn('[AuthInterceptor] Token expired & idle → cancelling request');
      auth.logout();
      dialogService.open(ReloginDialog, {
        header: 'Session Expired',
        width: '400px',
        closable: false,
        modal: true
      });
      return EMPTY; // ✅ Cancel intentionally
    } else {
      console.warn('[AuthInterceptor] Token expired but active → refreshing');
      return auth.refreshToken().pipe(
        switchMap(() => {
          const newToken = auth.getToken();
          if (newToken) {
            req = req.clone({
              setHeaders: { Authorization: `Bearer ${newToken}` }
            });
          }
          return next(req); // ✅ Continue after refresh
        }),
        catchError((err) => {
          console.error('[AuthInterceptor] Refresh failed → cancelling', err);
          auth.logout();
          messageService.add({
            severity: 'error',
            summary: 'Session Expired',
            detail: 'Please log in again.',
            life: 3000
          });
          dialogService.open(ReloginDialog, {
            header: 'Session Expired',
            width: '400px',
            closable: false,
            modal: true
          });
          return EMPTY; // ✅ Cancel if refresh fails
        })
      );
    }
  }

  // ✅ Token near expiry but not expired → refresh before request
  if (nearExpiry && !idle) {
    console.log('[AuthInterceptor] Token near expiry → refreshing before request');
    return auth.refreshToken().pipe(
      switchMap(() => {
        const newToken = auth.getToken();
        if (newToken) {
          req = req.clone({
            setHeaders: { Authorization: `Bearer ${newToken}` }
          });
        }
        return next(req);
      }),
      catchError((err) => {
        console.error('[AuthInterceptor] Background refresh failed', err);
        return next(req); // still forward with old token
      })
    );
  }

  // Attach token if available
  if (token) {
    req = req.clone({
      setHeaders: { Authorization: `Bearer ${token}` }
    });
  }

  console.log('[AuthInterceptor] Forwarding request to backend');
  return next(req); // ✅ Always forward if valid
};
