import { DocumentType, Relationship } from './enums';

/** Integrante del grupo familiar (espeja DependentDTO). */
export interface Dependent {
  id: number;
  relationship: Relationship;
  firstName: string;
  lastName: string;
  birthDate: string; // ISO yyyy-MM-dd
}

/** Cliente titular con su grupo familiar (espeja CustomerDTO). */
export interface Customer {
  id: number;
  firstName: string;
  lastName: string;
  documentType: DocumentType;
  documentNumber: string;
  birthDate: string;
  email?: string;
  phone?: string;
  dependents: Dependent[];
}

/** Cuerpo para dar de alta un integrante (espeja DependentRequest). */
export interface DependentRequest {
  relationship: Relationship;
  firstName: string;
  lastName: string;
  birthDate: string;
}

/** Cuerpo para dar de alta un cliente con su grupo familiar (espeja CustomerRequest). */
export interface CustomerRequest {
  firstName: string;
  lastName: string;
  documentType: DocumentType;
  documentNumber: string;
  birthDate: string;
  email?: string;
  phone?: string;
  dependents: DependentRequest[];
}
