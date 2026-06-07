import { Component, inject, signal } from '@angular/core';
import { describeError } from '../../core/api-error';
import { COVERAGE_LEVEL_LABELS } from '../../core/models/enums';
import { HealthPlan } from '../../core/models/health-plan.model';
import { PlanService } from '../../core/services/plan.service';

/** Catálogo de planes en modo lectura. */
@Component({
  selector: 'app-plans',
  templateUrl: './plans.html',
})
export class Plans {
  private readonly planService = inject(PlanService);

  readonly coverageLabels = COVERAGE_LEVEL_LABELS;
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly plans = signal<HealthPlan[]>([]);

  constructor() {
    this.planService.list().subscribe({
      next: (plans) => {
        this.plans.set(plans);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(describeError(err));
        this.loading.set(false);
      },
    });
  }
}
