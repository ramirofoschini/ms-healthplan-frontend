import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from './auth.service';

/**
 * Agrega el header HTTP Basic a cada request (salvo que ya traiga uno, como la
 * verificación del login) y, ante un 401, cierra la sesión y vuelve al login.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const header = auth.authHeader();
  const request =
    header && !req.headers.has('Authorization')
      ? req.clone({ setHeaders: { Authorization: header } })
      : req;

  return next(request).pipe(
    catchError((error) => {
      if (error.status === 401) {
        auth.logout();
        router.navigate(['/login']);
      }
      return throwError(() => error);
    }),
  );
};
