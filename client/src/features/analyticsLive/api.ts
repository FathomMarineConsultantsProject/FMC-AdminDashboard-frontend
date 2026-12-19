import api from "@/config/axios";
import type { Filters, LiveResponse } from "./types";

export interface Option {
  id: string;
  name: string;
}

export const fetchAnalyticsLive = async (f: Filters, fleetCompanyId: string): Promise<LiveResponse> => {
  const params: Record<string, string | number> = { months: f.months };
  if (f.companyId) params.companyId = f.companyId;
  if (f.shipId) params.shipId = f.shipId;
  // The company fleet section follows its own selector, defaulting to the page filter.
  const res = await api.get<LiveResponse>("/api/analytics-live", { params });
  if (fleetCompanyId && fleetCompanyId !== f.companyId) {
    const fleet = await api.get("/api/analytics-live/companyFleet", {
      params: { companyId: fleetCompanyId },
    });
    res.data.data.companyFleet = fleet.data.data;
  }
  return res.data;
};

export const fetchCompanyOptions = async (): Promise<Option[]> => {
  const res = await api.get("/companies/options");
  const rows: { company_id: string; company_name: string }[] = res.data?.rows ?? [];
  return rows.map((r) => ({ id: String(r.company_id), name: r.company_name }));
};

export const fetchShipOptions = async (companyId: string): Promise<Option[]> => {
  const res = await api.get("/ships/options", { params: companyId ? { company_id: companyId } : {} });
  const rows: { ship_id: number | string; ship_name: string }[] = res.data?.rows ?? [];
  return rows.map((r) => ({ id: String(r.ship_id), name: r.ship_name }));
};
