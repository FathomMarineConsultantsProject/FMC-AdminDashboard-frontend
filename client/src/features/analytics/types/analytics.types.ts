export type AnalyticsTab = 'Executive' | 'Company' | 'Ships' | 'Crew' | 'Training & Learning' | 'Assessment' | 'Compliance';
export type Row = Record<string, unknown>;
export interface AnalyticsFilters { companyId?: string; shipId?: string; }
export interface PageProps { filters: AnalyticsFilters; onCompany: (id: string) => void; onShip: (id: string, companyId?: string) => void; onCrew: (id: string) => void; onTab: (tab: AnalyticsTab) => void; selectedUserId?: string; onBackToCrew: () => void; }
export const obj = (v: unknown): Row => v !== null && typeof v === 'object' && !Array.isArray(v) ? v as Row : {};
export const rows = (v: unknown): Row[] => Array.isArray(v) ? v.filter(x => x !== null && typeof x === 'object' && !Array.isArray(x)) as Row[] : [];
export const num = (v: unknown): number | null => (typeof v === 'number' || (typeof v === 'string' && v.trim() !== '')) && Number.isFinite(Number(v)) ? Number(v) : null;
export const id = (v: unknown): string => typeof v === 'string' || typeof v === 'number' ? String(v) : '';
export const label = (s: string) => s.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
