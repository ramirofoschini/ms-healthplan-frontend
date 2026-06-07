import { Component, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { describeError } from '../../core/api-error';
import { Customer } from '../../core/models/customer.model';
import { RELATIONSHIP_LABELS, Relationship } from '../../core/models/enums';
import { HealthPlan } from '../../core/models/health-plan.model';
import { Quote as QuoteResult } from '../../core/models/quote.model';
import { CustomerService } from '../../core/services/customer.service';
import { PlanService } from '../../core/services/plan.service';
import { QuoteService } from '../../core/services/quote.service';

/** Cotizador: elige plan y cliente, simula y muestra el desglose por integrante. */
@Component({
  selector: 'app-quote',
  imports: [ReactiveFormsModule, RouterLink, CurrencyPipe, DatePipe],
  templateUrl: './quote.html',
  styleUrl: './quote.css',
})
export class Quote {
  private readonly fb = inject(FormBuilder);
  private readonly planService = inject(PlanService);
  private readonly customerService = inject(CustomerService);
  private readonly quoteService = inject(QuoteService);

  readonly loadingData = signal(true);
  readonly loadError = signal<string | null>(null);
  readonly plans = signal<HealthPlan[]>([]);
  readonly customers = signal<Customer[]>([]);

  readonly quoting = signal(false);
  readonly quoteError = signal<string | null>(null);
  readonly result = signal<QuoteResult | null>(null);

  readonly form = this.fb.group({
    planId: [null as number | null, Validators.required],
    customerId: [null as number | null, Validators.required],
    date: [''],
  });

  constructor() {
    // Plan y clientes alimentan los desplegables: se piden en paralelo.
    forkJoin({
      plans: this.planService.list(),
      customers: this.customerService.list(),
    }).subscribe({
      next: ({ plans, customers }) => {
        this.plans.set(plans.filter((plan) => plan.active));
        this.customers.set(customers);
        this.loadingData.set(false);
      },
      error: (err) => {
        this.loadError.set(describeError(err));
        this.loadingData.set(false);
      },
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { planId, customerId, date } = this.form.getRawValue();
    this.quoting.set(true);
    this.quoteError.set(null);
    this.result.set(null);

    this.quoteService
      .simulate({ planId: planId!, customerId: customerId!, date: date || undefined })
      .subscribe({
        next: (quote) => {
          this.result.set(quote);
          this.quoting.set(false);
        },
        error: (err) => {
          this.quoteError.set(describeError(err));
          this.quoting.set(false);
        },
      });
  }

  /** "TITULAR" o el nombre del parentesco traducido al español. */
  memberLabel(memberType: string): string {
    if (memberType === 'TITULAR') {
      return 'Titular';
    }
    return RELATIONSHIP_LABELS[memberType as Relationship] ?? memberType;
  }
}
