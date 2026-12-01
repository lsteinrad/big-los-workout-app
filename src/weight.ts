import type { MetricRecord } from './engine';

export const WEIGHT_GOAL_LB = 270;

export function weightInPounds(metric: MetricRecord): number | null {
  if (metric.kind !== 'Body weight' || !Number.isFinite(metric.value) || metric.value <= 0) return null;
  const unit = metric.unit?.trim().toLowerCase();
  if (unit === 'lb' || unit === 'lbs' || unit === 'pound' || unit === 'pounds') return metric.value;
  if (unit === 'kg' || unit === 'kilogram' || unit === 'kilograms') return metric.value * 2.2046226218;
  return null;
}

export function localDateLabel(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function weekStart(date: Date): string {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12);
  monday.setDate(monday.getDate() - (monday.getDay() + 6) % 7);
  return localDateLabel(monday);
}

export function weightRecordedThisWeek(metrics: MetricRecord[], date: Date): boolean {
  const start = weekStart(date);
  const today = localDateLabel(date);
  return metrics.some(metric => weightInPounds(metric) !== null &&
    localDateLabel(new Date(metric.recordedAt)) >= start && localDateLabel(new Date(metric.recordedAt)) <= today);
}
