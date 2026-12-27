"use client";

import { useEffect } from "react";
import { shouldReportExposure, type Variant } from "@/lib/homepage-experiment";
import { rememberHomepageVariant } from "@/lib/homepage-experiment-client";

/**
 * Remembers which homepage this visitor got for the rest of the page load.
 * Analytics reporting was removed with the independent-site migration.
 */
export function ExperimentExposure({ variant }: { variant: Variant }) {
  useEffect(() => {
    if (!shouldReportExposure(window.location.search)) return;
    rememberHomepageVariant(variant);
  }, [variant]);

  return null;
}
