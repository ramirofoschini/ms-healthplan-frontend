import { Component, inject, signal } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { describeError } from '../../core/api-error';
import { CustomerImportResult } from '../../core/models/customer-import.model';
import { Customer, CustomerRequest } from '../../core/models/customer.model';
import {
  DOCUMENT_TYPE_LABELS,
  DocumentType,
  RELATIONSHIP_LABELS,
  Relationship,
} from '../../core/models/enums';
import { CustomerService } from '../../core/services/customer.service';

/** Listado, alta y edición de clientes (titular + grupo familiar). */
@Component({
  selector: 'app-customers',
  imports: [ReactiveFormsModule],
  templateUrl: './customers.html',
  styleUrl: './customers.css',
})
export class Customers {
  private readonly fb = inject(FormBuilder);
  private readonly customerService = inject(CustomerService);

  readonly documentTypeLabels = DOCUMENT_TYPE_LABELS;
  readonly documentTypes = Object.keys(DOCUMENT_TYPE_LABELS) as DocumentType[];
  readonly relationshipLabels = RELATIONSHIP_LABELS;
  readonly relationships = Object.keys(RELATIONSHIP_LABELS) as Relationship[];
  readonly today = new Date().toISOString().slice(0, 10);

  readonly loading = signal(true);
  readonly listError = signal<string | null>(null);
  readonly customers = signal<Customer[]>([]);

  readonly showForm = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly saving = signal(false);
  readonly formError = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);

  // --- Importación masiva (Excel) ---
  readonly showImport = signal(false);
  readonly importing = signal(false);
  readonly importError = signal<string | null>(null);
  readonly importResult = signal<CustomerImportResult | null>(null);
  readonly selectedFileName = signal<string | null>(null);
  private selectedFile: File | null = null;

  readonly form = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    documentType: ['DNI' as DocumentType, Validators.required],
    documentNumber: ['', Validators.required],
    birthDate: ['', Validators.required],
    email: ['', Validators.email],
    phone: [''],
    dependents: this.fb.array<FormGroup>([]),
  });

  constructor() {
    this.loadCustomers();
  }

  get dependents(): FormArray<FormGroup> {
    return this.form.get('dependents') as FormArray<FormGroup>;
  }

  loadCustomers(): void {
    this.loading.set(true);
    this.customerService.list().subscribe({
      next: (customers) => {
        this.customers.set(customers);
        this.loading.set(false);
      },
      error: (err) => {
        this.listError.set(describeError(err));
        this.loading.set(false);
      },
    });
  }

  // --- Importación masiva ---

  toggleImport(): void {
    this.showImport.update((open) => !open);
    this.importError.set(null);
    this.importResult.set(null);
    this.selectedFile = null;
    this.selectedFileName.set(null);
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.selectedFile = input.files?.[0] ?? null;
    this.selectedFileName.set(this.selectedFile?.name ?? null);
    this.importResult.set(null);
    this.importError.set(null);
  }

  downloadTemplate(): void {
    this.customerService.downloadTemplate().subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'plantilla-clientes.xlsx';
        link.click();
        URL.revokeObjectURL(url);
      },
      error: (err) => this.importError.set(describeError(err)),
    });
  }

  runImport(): void {
    if (!this.selectedFile) {
      this.importError.set('Elegí un archivo Excel primero.');
      return;
    }
    this.importing.set(true);
    this.importError.set(null);
    this.importResult.set(null);

    this.customerService.importExcel(this.selectedFile).subscribe({
      next: (result) => {
        this.importing.set(false);
        this.importResult.set(result);
        if (result.created > 0) {
          this.loadCustomers();
        }
      },
      error: (err) => {
        this.importError.set(describeError(err));
        this.importing.set(false);
      },
    });
  }

  /** Botón del encabezado: cierra el formulario o lo abre en modo alta. */
  toggleForm(): void {
    if (this.showForm()) {
      this.showForm.set(false);
      return;
    }
    this.newCustomer();
  }

  newCustomer(): void {
    this.editingId.set(null);
    this.resetForm();
    this.formError.set(null);
    this.successMessage.set(null);
    this.showForm.set(true);
  }

  editCustomer(customer: Customer): void {
    this.editingId.set(customer.id);
    this.dependents.clear();
    customer.dependents.forEach((d) => this.dependents.push(this.dependentGroup(d)));
    this.form.patchValue({
      firstName: customer.firstName,
      lastName: customer.lastName,
      documentType: customer.documentType,
      documentNumber: customer.documentNumber,
      birthDate: customer.birthDate,
      email: customer.email ?? '',
      phone: customer.phone ?? '',
    });
    this.formError.set(null);
    this.successMessage.set(null);
    this.showForm.set(true);
  }

  addDependent(): void {
    this.dependents.push(this.dependentGroup());
  }

  removeDependent(index: number): void {
    this.dependents.removeAt(index);
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const id = this.editingId();
    this.saving.set(true);
    this.formError.set(null);

    const request = this.toRequest();
    const op = id
      ? this.customerService.update(id, request)
      : this.customerService.create(request);

    op.subscribe({
      next: () => {
        this.saving.set(false);
        this.successMessage.set(id ? 'Cliente actualizado.' : 'Cliente dado de alta correctamente.');
        this.editingId.set(null);
        this.resetForm();
        this.showForm.set(false);
        this.loadCustomers();
      },
      error: (err) => {
        this.formError.set(describeError(err));
        this.saving.set(false);
      },
    });
  }

  private dependentGroup(dependent?: {
    relationship: Relationship;
    firstName: string;
    lastName: string;
    birthDate: string;
  }): FormGroup {
    return this.fb.group({
      relationship: [dependent?.relationship ?? ('CHILD' as Relationship), Validators.required],
      firstName: [dependent?.firstName ?? '', Validators.required],
      lastName: [dependent?.lastName ?? '', Validators.required],
      birthDate: [dependent?.birthDate ?? '', Validators.required],
    });
  }

  /** Arma el cuerpo del request, omitiendo los campos opcionales vacíos. */
  private toRequest(): CustomerRequest {
    const raw = this.form.getRawValue();
    return {
      firstName: raw.firstName!,
      lastName: raw.lastName!,
      documentType: raw.documentType!,
      documentNumber: raw.documentNumber!,
      birthDate: raw.birthDate!,
      email: raw.email || undefined,
      phone: raw.phone || undefined,
      dependents: this.dependents.controls.map((group) => group.getRawValue()),
    };
  }

  private resetForm(): void {
    this.dependents.clear();
    this.form.reset({ documentType: 'DNI' });
  }
}
