import { describe, expect, it } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import PlateBuilder from '../../src/components/tools/PlateBuilder';

// Five non-wrapping diner buttons measured ~454px wide on a 375px phone (live, 2026-12-01),
// which widened the layout viewport and rendered the whole site zoomed out to about 83%.
describe('PlateBuilder diner selector', () => {
  const html = renderToStaticMarkup(React.createElement(PlateBuilder));
  const group = html.match(/<div[^>]*role="group"[^>]*aria-labelledby="diners-label"[^>]*>/);

  it('lets the diner row wrap so the buttons never widen a phone layout', () => {
    expect(group).not.toBeNull();
    expect(group![0]).toMatch(/\bflex-wrap\b/);
    expect(group![0]).not.toMatch(/\bflex-nowrap\b/);
  });

  it('names the group and exposes the selected count to assistive technology', () => {
    expect(html).toMatch(/<label id="diners-label"[^>]*>1\. Number of Diners<\/label>/);
    expect(html).toMatch(/<button[^>]*aria-pressed="true"[^>]*>2 Diners<\/button>/);
    expect((html.match(/aria-pressed="true"/g) ?? []).length).toBe(1);
    expect((html.match(/aria-pressed="false"/g) ?? []).length).toBe(4);
  });
});
