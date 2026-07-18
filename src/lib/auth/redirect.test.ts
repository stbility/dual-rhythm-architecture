import { describe, expect, it } from 'vitest';
import { safeInternalRedirect } from './redirect';

describe('authentication redirects', () => {
  it('allows only application-relative destinations', () => {
    expect(safeInternalRedirect('/dashboard/analytics')).toBe('/dashboard/analytics');
    expect(safeInternalRedirect('https://attacker.example')).toBe('/dashboard');
    expect(safeInternalRedirect('//attacker.example')).toBe('/dashboard');
    expect(safeInternalRedirect(null)).toBe('/dashboard');
  });
});
