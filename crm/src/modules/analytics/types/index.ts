export const valueTypes = ["numeric", "percentage", "currency", "duration", "json"] as const;
export type ValueType = (typeof valueTypes)[number];

export const scopeTypes = ["global", "employee", "department", "period"] as const;
export type ScopeType = (typeof scopeTypes)[number];

export interface MetricDefinition {
  id: string;
  code: string;
  name: string;
  description: string | null;
  valueType: ValueType;
  isActive: boolean;
}

export interface MetricSnapshot {
  id: string;
  metricId: string;
  scopeType: ScopeType;
  scopeId: string | null;
  periodStart: string;
  periodEnd: string;
  valueNumeric: number | null;
  valueJson: Record<string, unknown> | null;
  generatedAt: string;
}

export interface RankingEntry {
  position: number;
  entityId: string;
  entityName: string;
  value: number;
}

export interface RankingSnapshot {
  id: string;
  rankingCode: string;
  periodStart: string;
  periodEnd: string;
  entries: RankingEntry[];
  generatedAt: string;
}
