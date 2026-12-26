import { describe, expect, it } from 'vitest';
import { safeInternalPath } from '@/lib/safe-internal-path';

describe('safeInternalPath', () => {
  it.each(['/onboarding', '/biography/x/view?token=a%2Bb&a=1#foto', '/'])('accetta %s', (path) => {
    expect(safeInternalPath(path)).toBe(path);
  });

  it.each([
    '//evil.example/x',
    '/\\evil.example',
    '/\t/evil.example',
    '/.//evil.example',
    'https://evil.example',
    'javascript:alert(1)',
    'dashboard',
    '',
    null,
    undefined,
  ])('rifiuta %j', (value) => {
    expect(safeInternalPath(value)).toBeNull();
  });
});
