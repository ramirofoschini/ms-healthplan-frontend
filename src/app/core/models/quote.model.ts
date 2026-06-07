/** Datos de entrada para simular una cotización (espeja QuoteRequest). */
export interface QuoteRequest {
  planId: number;
  customerId: number;
  date?: string; // opcional: si no se envía, el backend tasa a hoy
}

/** Una línea del desglose: el precio de un integrante (espeja QuoteLineDTO). */
export interface QuoteLine {
  memberType: string;
  fullName: string;
  age: number;
  ageBandName: string;
  amount: number;
}

/** Resultado de la cotización con el desglose y el total (espeja QuoteDTO). */
export interface Quote {
  planId: number;
  planName: string;
  customerId: number;
  customerName: string;
  date: string;
  lines: QuoteLine[];
  total: number;
}
