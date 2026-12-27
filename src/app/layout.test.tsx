import assert from "node:assert/strict";
import { test } from "node:test";
import { Children, isValidElement, type ReactNode } from "react";
import { Header } from "@/components/header";
import { ThemeProvider } from "@/components/theme-provider";
import RootLayout from "./layout";

function find(type: unknown, node: ReactNode): ReactNode {
  for (const child of Children.toArray(node)) {
    if (!isValidElement<{ children?: ReactNode }>(child)) continue;
    const found = child.type === type ? child : find(type, child.props.children);
    if (found) return found;
  }
  return undefined;
}

test("the header is inside the theme provider", () => {
  const provider = find(ThemeProvider, RootLayout({ children: null }));
  assert.ok(isValidElement<{ children: ReactNode }>(provider), "the layout has a ThemeProvider");
  // Outside it, useTheme returns a setTheme that does nothing, without an error.
  assert.ok(find(Header, provider.props.children), "the header is inside the ThemeProvider");
});
