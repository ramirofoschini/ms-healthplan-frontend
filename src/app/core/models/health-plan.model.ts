import { CoverageLevel } from './enums';

/** Plan como producto vendible. Espeja HealthPlanResponse del backend. */
export interface HealthPlan {
  id: number;
  name: string;
  coverageLevel: CoverageLevel;
  active: boolean;
  documentPath?: string;
  clinics?: string;
  comments?: string;
}
