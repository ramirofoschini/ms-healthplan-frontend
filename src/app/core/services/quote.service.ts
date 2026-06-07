import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE } from '../api.config';
import { Quote, QuoteRequest } from '../models/quote.model';

/** Motor de tasación: simula una cotización (no la persiste). */
@Injectable({ providedIn: 'root' })
export class QuoteService {
  private readonly http = inject(HttpClient);

  simulate(request: QuoteRequest): Observable<Quote> {
    return this.http.post<Quote>(`${API_BASE}/quotes/simulate`, request);
  }
}
