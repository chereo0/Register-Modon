"use client";

import { useCallback, useEffect, useState } from "react";
import { onDataChanged } from "@/lib/services/admin-service";
import { ApiError, staffRequest } from "@/lib/services/api";

const REFRESH_MS = 10_000;

/**
 * Loads a staff address and keeps it fresh: every few seconds, after any action, and when `path`
 * changes. While a new path loads, the previous result stays on screen.
 */
export function useStaffData<T>(path: string) {
  const [state, setState] = useState<{ path: string; data?: T; error?: ApiError } | null>(null);
  const [version, setVersion] = useState(0);
  const reload = useCallback(() => setVersion((v) => v + 1), []);

  useEffect(() => onDataChanged(reload), [reload]);

  useEffect(() => {
    let active = true;
    const load = () =>
      staffRequest<T>(path).then(
        (data) => active && setState({ path, data }),
        (error: ApiError) => active && setState((old) => ({ path, data: old?.path === path ? old.data : undefined, error })),
      );
    void load();
    const timer = setInterval(() => !document.hidden && void load(), REFRESH_MS);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [path, version]);

  return { data: state?.data, error: state?.error, loading: state?.path !== path, reload };
}
