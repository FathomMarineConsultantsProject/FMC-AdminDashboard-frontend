import { useEffect, useState } from 'react';
import { fetchAnalytics, type Query } from '../services/analyticsApi';
import { obj, type Row } from '../types/analytics.types';
export interface AnalyticsState { data: Row | null; loading: boolean; error: string | null; retry: () => void; }
export function errorMessage(error: unknown): string {
  const e = obj(error); const payload = obj(obj(e.response).data);
  return String(payload.message || payload.error || e.message || 'Unable to load analytics.');
}
export function useAnalytics(path: string | null, filters: Query = {}): AnalyticsState {
  const queryKey = JSON.stringify(filters);
  const key = `${path ?? ''}:${queryKey}`;
  const [version, setVersion] = useState(0);
  const [state, setState] = useState<{key:string; version:number; data:Row|null; loading:boolean; error:string|null}>({key:'',version:-1,data:null,loading:true,error:null});
  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    let alive = true;
    setState({key,version,data:null,loading:true,error:null});
    fetchAnalytics(path, JSON.parse(queryKey) as Query, controller.signal).then(data => {
      if (alive) setState({key,version,data,loading:false,error:null});
    }).catch(error => {
      if (alive && !controller.signal.aborted) setState({key,version,data:null,loading:false,error:errorMessage(error)});
    });
    return () => {alive=false;controller.abort();};
  }, [path, key, queryKey, version]);
  const current = state.key === key && state.version === version;
  return {data: current && path ? state.data : null, loading: Boolean(path) && (!current || state.loading), error: current && path ? state.error : null, retry: () => setVersion(v=>v+1)};
}
