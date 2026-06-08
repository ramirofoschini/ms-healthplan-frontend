import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE } from '../api.config';
import { PlanPrice, PlanPriceRequest } from '../models/plan-price.model';

/** Precios de un plan por franja etaria. */
@Injectable({ providedIn: 'root' })
export class PriceService {
  private readonly http = inject(HttpClient);

  list(planId: number): Observable<PlanPrice[]> {
    return this.http.get<PlanPrice[]>(`${API_BASE}/plans/${planId}/prices`);
  }

  create(planId: number, request: PlanPriceRequest): Observable<PlanPrice> {
    return this.http.post<PlanPrice>(`${API_BASE}/plans/${planId}/prices`, request);
  }
}
