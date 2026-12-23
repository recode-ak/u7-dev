import { describe, expect, it } from 'bun:test';
import { errorTrace } from './error-trace';

// Ошибка в журнале: место в коде есть, текста нет — в нём бывают данные человека.

describe('errorTrace', () => {
  it('имя и кадры стека, текста ошибки нет', () => {
    const trace = errorTrace(new TypeError('Сауле, 7001'));

    expect(trace.error).toBe('TypeError');
    expect(trace.stack?.[0]).toContain('error-trace.test.ts');
    expect(JSON.stringify(trace)).not.toContain('Сауле');
  });

  it('текст в несколько строк, похожий на стек, — тоже не попадает', () => {
    const trace = errorTrace(new Error('первая\n    at Сауле (7001)\nещё'));

    expect(trace.stack?.[0]).toContain('error-trace.test.ts');
    expect(JSON.stringify(trace)).not.toContain('Сауле');
  });

  it('код отказа из причины — есть, прочее из неё — нет', () => {
    const cause = { code: 'ACCESS_DENIED', payload: { name: 'Сауле' } };

    const trace = errorTrace(new Error('x', { cause }));

    expect(trace.code).toBe('ACCESS_DENIED');
    expect(JSON.stringify(trace)).not.toContain('Сауле');
  });

  it('код причины — не код отказа — не попадает', () => {
    const cause = { code: 'Сауле, 7001' };

    expect(errorTrace(new Error('x', { cause }))).not.toHaveProperty('code');
  });

  it('стека нет — одно имя', () => {
    const error = new Error('x');
    error.stack = undefined;

    expect(errorTrace(error)).toEqual({ error: 'Error', stack: [] });
  });

  it('брошена не ошибка — её вид, без значения', () => {
    expect(errorTrace('Сауле')).toEqual({ error: 'string' });
  });
});
