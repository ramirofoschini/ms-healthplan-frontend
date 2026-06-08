/** Precio de un plan para una franja etaria (espeja PlanPriceDTO). */
export interface PlanPrice {
  id: number;
  planId: number;
  planName: string;
  ageBandId: number;
  ageBandName: string;
  amount: number;
  validFrom: string;
  validTo?: string;
}

/** Cuerpo para cargar un precio (espeja PlanPriceRequest; el planId va en la URL). */
export interface PlanPriceRequest {
  ageBandId: number;
  amount: number;
  validFrom: string;
  validTo?: string;
}