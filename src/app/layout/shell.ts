import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/auth/auth.service';

/**
 * Marco de la aplicación para las rutas internas: barra de navegación con los
 * accesos principales, el usuario en sesión y el botón de salir, más el
 * router-outlet donde se renderiza cada vista.
 */
@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './shell.html',
  styleUrl: './shell.css',
})
export class Shell {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly username = this.auth.username;

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
