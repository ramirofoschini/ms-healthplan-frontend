import { HttpClient } from '@angular/common/http';
import { computed, Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { API_BASE } from '../api.config';

/**
 * Maneja la sesión contra el backend, que usa HTTP Basic. Guarda el header
 * "Basic <base64(user:pass)>" en sessionStorage para sobrevivir a un F5 sin
 * persistir entre cierres del navegador. No es un esquema seguro (base64 es
 * reversible): alcanza para una herramienta interna de MVP, no para producción.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);

  private static readonly HEADER_KEY = 'healthplan.authHeader';
  private static readonly USER_KEY = 'healthplan.username';

  private readonly authHeaderSignal = signal<string | null>(
    sessionStorage.getItem(AuthService.HEADER_KEY),
  );
  readonly username = signal<string | null>(sessionStorage.getItem(AuthService.USER_KEY));
  readonly isLoggedIn = computed(() => this.authHeaderSignal() !== null);

  /** Header Authorization a inyectar en cada request; null si no hay sesión. */
  authHeader(): string | null {
    return this.authHeaderSignal();
  }

  /**
   * Verifica las credenciales contra un endpoint liviano autenticado. Si la
   * respuesta es 200, las guarda; si es 401, el observable emite error y el
   * componente de login muestra el mensaje.
   */
  login(username: string, password: string): Observable<unknown> {
    const header = 'Basic ' + btoa(`${username}:${password}`);
    return this.http
      .get(`${API_BASE}/age-bands`, { headers: { Authorization: header } })
      .pipe(tap(() => this.persist(header, username)));
  }

  logout(): void {
    sessionStorage.removeItem(AuthService.HEADER_KEY);
    sessionStorage.removeItem(AuthService.USER_KEY);
    this.authHeaderSignal.set(null);
    this.username.set(null);
  }

  private persist(header: string, username: string): void {
    sessionStorage.setItem(AuthService.HEADER_KEY, header);
    sessionStorage.setItem(AuthService.USER_KEY, username);
    this.authHeaderSignal.set(header);
    this.username.set(username);
  }
}
