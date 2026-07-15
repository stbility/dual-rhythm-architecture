import type { RawIndicatorResponses } from './measurement';
import type { TheOSSIndexOutput } from './theossindex';
export type ScenarioHorizonMonths = 3 | 6 | 12 | 24;
export interface RSCMilestone { horizonMonths: ScenarioHorizonMonths; targets: RawIndicatorResponses; output: TheOSSIndexOutput }
export interface RSCScenario { id: string; assessmentId: string; name: string; status: 'draft' | 'active' | 'archived'; explicitlyScenario: true; milestones: RSCMilestone[]; version: '1.0.0'; createdAt: string; createdBy: string }
