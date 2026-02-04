export interface RiskContext {
  ip: string;
  path: string;
  method: string;
  userAgent?: string;
  requestCount: number;
}

export enum RiskDecision {
  ALLOW = 'ALLOW',
  THROTTLE = 'THROTTLE',
  BLOCK = 'BLOCK',
}

export interface RiskResult {
  score: number;
  decision: RiskDecision;
}
