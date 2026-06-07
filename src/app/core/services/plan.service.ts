import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE } from '../api.config';
import { HealthPlan } from '../models/health-plan.model';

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
}
