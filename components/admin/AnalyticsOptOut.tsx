"use client";

import { useEffect } from "react";
import { setAnalyticsOptOut } from "@/lib/analytics";

/** Panele giren tarayıcı, sitedeki gezintisini istatistiğe saydırmaz. */
export function AnalyticsOptOut() {
  useEffect(() => setAnalyticsOptOut(), []);
  return null;
}
