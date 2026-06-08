import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { describeError } from '../../core/api-error';
import { AgeBand } from '../../core/models/age-band.model';
import { COVERAGE_LEVEL_LABELS, CoverageLevel } from '../../core/models/enums';
import { HealthPlan, HealthPlanRequest } from '../../core/models/health-plan.model';
import { PlanPrice } from '../../core/models/plan-price.model';
import { AgeBandService } from '../../core/services/age-band.service';
import { PlanService } from '../../core/services/plan.service';
import { PriceService } from '../../core/services/price.service';

/**
 * Administración de planes: alta y edición de planes, y carga de precios por
 * franja etaria. El backend exige rol ADMIN/SUPERVISOR para escribir; si el
 * usuario no lo tiene, la API responde 403 y se muestra el error.
 */
@Component({
  selector: 'app-plans',
  imports: [ReactiveFormsModule, CurrencyPipe, DatePipe],
  templateUrl: './plans.html',
  styleUrl: './plans.css',
})
export class Plans {
  private readonly planService = inject(PlanService);
  private readonly priceService = inject(PriceService);
  private readonly ageBandService = inject(AgeBandService);
  private readonly fb = inject(FormBuilder);

  readonly coverageLabels = COVERAGE_LEVEL_LABELS;
  readonly coverageLevels = Object.keys(COVERAGE_LEVEL_LABELS) as CoverageLevel[];
  readonly today = new Date().toISOString().slice(0, 10);

  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly plans = signal<HealthPlan[]>([]);
  readonly ageBands = signal<AgeBand[]>([]);
  readonly feedback = signal<string | null>(null);

  // --- Alta / edición de plan ---
  readonly showPlanForm = signal(false);
  readonly editingPlanId = signal<number | null>(null);
  readonly savingPlan = signal(false);
  readonly planError = signal<string | null>(null);
  readonly planForm = this.fb.group({
    name: ['', Validators.required],
    coverageLevel: ['BASIC' as CoverageLevel, Validators.required],
    active: [true],
    clinics: [''],
    comments: [''],
  });

  // --- Panel de precios del plan seleccionado ---
  readonly pricesPlan = signal<HealthPlan | null>(null);
  readonly prices = signal<PlanPrice[]>([]);
  readonly pricesLoading = signal(false);
  readonly savingPrice = signal(false);
  readonly priceError = signal<string | null>(null);
  readonly priceForm = this.fb.group({
    ageBandId: [null as number | null, Validators.required],
    amount: [null as number | null, [Validators.required, Validators.min(1)]],
    validFrom: [this.today, Validators.required],
  });

  constructor() {
    this.loadPlans();
    this.ageBandService.list().subscribe({ next: (bands) => this.ageBands.set(bands) });
  }

  loadPlans(): void {
    this.loading.set(true);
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

  newPlan(): void {
    this.editingPlanId.set(null);
    this.planForm.reset({ coverageLevel: 'BASIC', active: true });
    this.planError.set(null);
    this.feedback.set(null);
    this.showPlanForm.set(true);
  }

  editPlan(plan: HealthPlan): void {
    this.editingPlanId.set(plan.id);
    this.planForm.reset({
      name: plan.name,
      coverageLevel: plan.coverageLevel,
      active: plan.active,
      clinics: plan.clinics ?? '',
      comments: plan.comments ?? '',
    });
    this.planError.set(null);
    this.feedback.set(null);
    this.showPlanForm.set(true);
  }

  cancelPlan(): void {
    this.showPlanForm.set(false);
  }

  savePlan(): void {
    if (this.planForm.invalid) {
      this.planForm.markAllAsTouched();
      return;
    }
    const raw = this.planForm.getRawValue();
    const request: HealthPlanRequest = {
      name: raw.name!,
      coverageLevel: raw.coverageLevel!,
      active: raw.active!,
      clinics: raw.clinics || undefined,
      comments: raw.comments || undefined,
    };
    const id = this.editingPlanId();
    this.savingPlan.set(true);
    this.planError.set(null);

    const op = id ? this.planService.update(id, request) : this.planService.create(request);
    op.subscribe({
      next: () => {
        this.savingPlan.set(false);
        this.showPlanForm.set(false);
        this.feedback.set(id ? 'Plan actualizado.' : 'Plan creado.');
        this.loadPlans();
      },
      error: (err) => {
        this.planError.set(describeError(err));
        this.savingPlan.set(false);
      },
    });
  }

  openPrices(plan: HealthPlan): void {
    this.pricesPlan.set(plan);
    this.priceForm.reset({ validFrom: this.today });
    this.priceError.set(null);
    this.loadPrices(plan.id);
  }

  closePrices(): void {
    this.pricesPlan.set(null);
  }

  loadPrices(planId: number): void {
    this.pricesLoading.set(true);
    this.priceService.list(planId).subscribe({
      next: (prices) => {
        this.prices.set(prices);
        this.pricesLoading.set(false);
      },
      error: (err) => {
        this.priceError.set(describeError(err));
        this.pricesLoading.set(false);
      },
    });
  }

  addPrice(): void {
    const plan = this.pricesPlan();
    if (!plan || this.priceForm.invalid) {
      this.priceForm.markAllAsTouched();
      return;
    }
    const raw = this.priceForm.getRawValue();
    this.savingPrice.set(true);
    this.priceError.set(null);

    this.priceService
      .create(plan.id, { ageBandId: raw.ageBandId!, amount: raw.amount!, validFrom: raw.validFrom! })
      .subscribe({
        next: () => {
          this.savingPrice.set(false);
          this.priceForm.reset({ validFrom: this.today });
          this.loadPrices(plan.id);
        },
        error: (err) => {
          this.priceError.set(describeError(err));
          this.savingPrice.set(false);
        },
      });
  }
}
