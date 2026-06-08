import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE } from '../api.config';
import { HealthPlan, HealthPlanRequest } from '../models/health-plan.model';

/** Acceso a los planes de salud (catálogo de productos). */
@Injectable({ providedIn: 'root' })
export class PlanService {
  private readonly http = inject(HttpClient);

  list(): Observable<HealthPlan[]> {
    return this.http.get<HealthPlan[]>(`${API_BASE}/health-plans`);
  }

  getById(id: number): Observable<HealthPlan> {
    return this.http.get<HealthPlan>(`${API_BASE}/health-plans/${id}`);
  }

  create(request: HealthPlanRequest): Observable<HealthPlan> {
    return this.http.post<HealthPlan>(`${API_BASE}/health-plans`, request);
  }

  update(id: number, request: HealthPlanRequest): Observable<HealthPlan> {
    return this.http.put<HealthPlan>(`${API_BASE}/health-plans/${id}`, request);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${API_BASE}/health-plans/${id}`);
  }
}
