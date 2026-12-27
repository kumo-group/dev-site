"use client";
import { UnifiedSearchDialog } from "@kumo-group/docs-ui/components/unified-search";
import type { SharedProps } from "fumadocs-ui/components/dialog/search";
export default function CustomSearchDialog(props: SharedProps) {
  return <UnifiedSearchDialog {...props} api="/api/search" />;
}
