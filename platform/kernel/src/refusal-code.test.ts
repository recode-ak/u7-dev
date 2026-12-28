import { describe, expect, it } from 'bun:test';
import { CoreErrors } from 'dmg-core';
import { refusalCode } from './refusal-code';

describe('refusalCode', () => {
  it('незнакомый отказ сервиса — его исходный код', () => {
    const error = CoreErrors.SERVICE_REFUSED.make({
      service: 'projects',
      code: 'PROJECT_ON_HOLD',
    });
    expect(refusalCode(error)).toBe('PROJECT_ON_HOLD');
  });

  it('прочие — свой код', () => {
    expect(refusalCode(CoreErrors.SERVER_INTERNAL.make())).toBe(
      'SERVER_INTERNAL',
    );
  });
});
