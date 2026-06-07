import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE } from '../api.config';
import { AgeBand } from '../models/age-band.model';

/** Acceso a las franjas etarias disponibles para tarifar. */
@Injectable({ providedIn: 'root' })
export class AgeBandService {
  private readonly http = inject(HttpClient);

  list(): Observable<AgeBand[]> {
    return this.http.get<AgeBand[]>(`${API_BASE}/age-bands`);
  }
}
