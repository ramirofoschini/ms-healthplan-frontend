import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE } from '../api.config';
import { CustomerImportResult } from '../models/customer-import.model';
import { Customer, CustomerRequest, DependentRequest } from '../models/customer.model';

/** Alta y consulta de clientes y su grupo familiar. */
@Injectable({ providedIn: 'root' })
export class CustomerService {
  private readonly http = inject(HttpClient);

  list(): Observable<Customer[]> {
    return this.http.get<Customer[]>(`${API_BASE}/customers`);
  }

  getById(id: number): Observable<Customer> {
    return this.http.get<Customer>(`${API_BASE}/customers/${id}`);
  }

  create(request: CustomerRequest): Observable<Customer> {
    return this.http.post<Customer>(`${API_BASE}/customers`, request);
  }

  update(id: number, request: CustomerRequest): Observable<Customer> {
    return this.http.put<Customer>(`${API_BASE}/customers/${id}`, request);
  }

  addDependent(customerId: number, request: DependentRequest): Observable<Customer> {
    return this.http.post<Customer>(`${API_BASE}/customers/${customerId}/dependents`, request);
  }

  /** Carga masiva de clientes desde un Excel (.xlsx). */
  importExcel(file: File): Observable<CustomerImportResult> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<CustomerImportResult>(`${API_BASE}/customers/import`, formData);
  }

  /** Descarga la plantilla Excel (con el header de autenticación del interceptor). */
  downloadTemplate(): Observable<Blob> {
    return this.http.get(`${API_BASE}/customers/import/template`, { responseType: 'blob' });
  }
}
