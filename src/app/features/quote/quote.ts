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

  /**
   * Genera y descarga la propuesta de cotización en PDF (en el navegador).
   * jsPDF se importa dinámicamente para no cargarlo hasta que se usa.
   */
  async downloadPdf(): Promise<void> {
    const quote = this.result();
    if (!quote) {
      return;
    }

    const { jsPDF } = await import('jspdf');
    const autoTable = (await import('jspdf-autotable')).default;

    const doc = new jsPDF();
    const brand: [number, number, number] = [30, 111, 92];

    doc.setTextColor(...brand);
    doc.setFontSize(20);
    doc.text('HealthPlan', 14, 20);
    doc.setTextColor(80);
    doc.setFontSize(13);
    doc.text('Propuesta de cotización', 14, 28);

    doc.setTextColor(40);
    doc.setFontSize(11);
    doc.text(`Plan: ${quote.planName}`, 14, 42);
    doc.text(`Cliente: ${quote.customerName}`, 14, 49);
    doc.text(`Fecha de cotización: ${this.formatDate(quote.date)}`, 14, 56);

    autoTable(doc, {
      startY: 64,
      head: [['Integrante', 'Nombre', 'Edad', 'Franja', 'Precio']],
      body: quote.lines.map((line) => [
        this.memberLabel(line.memberType),
        line.fullName,
        String(line.age),
        line.ageBandName,
        this.formatMoney(line.amount),
      ]),
      foot: [['', '', '', 'Total mensual', this.formatMoney(quote.total)]],
      headStyles: { fillColor: brand },
      footStyles: { fillColor: [240, 244, 243], textColor: brand, fontStyle: 'bold' },
      columnStyles: { 2: { halign: 'right' }, 4: { halign: 'right' } },
    });

    doc.setFontSize(9);
    doc.setTextColor(120);
    doc.text(
      'Cotización de carácter informativo. No constituye una oferta contractual.',
      14,
      doc.internal.pageSize.getHeight() - 12,
    );

    const safeName = quote.customerName.replace(/\s+/g, '-').toLowerCase();
    doc.save(`cotizacion-${safeName}.pdf`);
  }

  private formatMoney(amount: number): string {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      minimumFractionDigits: 2,
    }).format(amount);
  }

  private formatDate(iso: string): string {
    const [year, month, day] = iso.split('-');
    return `${day}/${month}/${year}`;
  }
}
