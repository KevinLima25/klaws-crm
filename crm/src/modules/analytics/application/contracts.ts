export interface MetricRepository {
  listDefinitions(codes?: string[]): Promise<unknown[]>;
  createSnapshot(input: {
    metricId: string;
    scopeType: string;
    scopeId?: string;
    periodStart: string;
    periodEnd: string;
    valueNumeric?: number;
    valueJson?: Record<string, unknown>;
  }): Promise<{ id: string }>;

  findSnapshots(input: {
    metricIds?: string[];
    scopeType?: string;
    scopeId?: string;
    periodStart?: string;
    periodEnd?: string;
  }): Promise<unknown[]>;

  listRankings(code?: string): Promise<unknown[]>;
  saveRanking(input: {
    rankingCode: string;
    periodStart: string;
    periodEnd: string;
    entries: unknown[];
  }): Promise<{ id: string }>;
}

export interface AnalyticsRefreshJob {
  execute(): Promise<void>;
}
