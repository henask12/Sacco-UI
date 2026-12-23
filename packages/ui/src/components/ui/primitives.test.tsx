import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FeedbackGroup, InputsGroup, NavigationGroup, OverlaysGroup, type GalleryLocale } from "../gallery/primitives-gallery";

// Base UI and the sidebar read these browser APIs; jsdom lacks them.
beforeEach(() => {
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({ matches: false, media: query, onchange: null, addEventListener: vi.fn(), removeEventListener: vi.fn(), addListener: vi.fn(), removeListener: vi.fn(), dispatchEvent: vi.fn() })),
  );
});
afterEach(() => vi.unstubAllGlobals());

describe("shadcn primitives (base-nova, CLI-generated)", () => {
  for (const locale of ["en", "am"] as GalleryLocale[])
    it(`renders every primitive in ${locale} without console errors`, () => {
      const errors = vi.spyOn(console, "error").mockImplementation(() => {});
      render(
        <>
          <InputsGroup locale={locale} />
          <OverlaysGroup locale={locale} />
          <FeedbackGroup locale={locale} />
          <NavigationGroup locale={locale} />
        </>,
      );
      // Open overlays really render their content (several modals are open at once here, so only
      // the top one is in the accessibility tree; check the rendered roles including hidden ones).
      expect(screen.getByRole("dialog", { name: locale === "en" ? "Approvals" : "ማጽደቂያዎች", hidden: true })).toBeInTheDocument();
      expect(screen.getByRole("alertdialog", { hidden: true })).toBeInTheDocument();
      expect(errors.mock.calls).toEqual([]);
      errors.mockRestore();
    });
});
