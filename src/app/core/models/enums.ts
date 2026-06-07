/**
 * Enumeraciones del dominio, espejadas de los enums del backend. Cada una viene
 * acompañada de un mapa de etiquetas en español para mostrar en la interfaz.
 */

export type DocumentType = 'DNI' | 'PASSPORT' | 'OTHER';

export const DOCUMENT_TYPE_LABELS: Record<DocumentType, string> = {
  DNI: 'DNI',
  PASSPORT: 'Pasaporte',
  OTHER: 'Otro',
};

export type Relationship = 'SPOUSE' | 'CHILD' | 'PARENT' | 'OTHER';

export const RELATIONSHIP_LABELS: Record<Relationship, string> = {
  SPOUSE: 'Cónyuge',
  CHILD: 'Hijo/a',
  PARENT: 'Padre/Madre',
  OTHER: 'Otro',
};

export type CoverageLevel = 'BASIC' | 'INTERMEDIATE' | 'PREMIUM';

export const COVERAGE_LEVEL_LABELS: Record<CoverageLevel, string> = {
  BASIC: 'Básico',
  INTERMEDIATE: 'Intermedio',
  PREMIUM: 'Premium',
};
