import { describe, expect, it } from 'bun:test';
import { expectErr, expectOk, testUuid } from 'dmg-core/testing';
import { CompanyAr } from './company.ar';
import { STARTING_INVITATION, STARTING_TEXTS } from './starting-texts.const';

const ID = testUuid('u7-dev');
const NURBOLAT = testUuid('nurbolat');
const ALIYA = testUuid('aliya');
const T0 = Date.UTC(2026, 11, 24);

const fresh = () => CompanyAr.create({ uuid: ID }, T0);
const edited = (part: Parameters<CompanyAr['edit']>[0], ...texts: string[]) => {
  const company = fresh();
  for (const text of texts) expectOk(company.edit(part, text, NURBOLAT, T0));
  return company;
};

describe('тексты компании без правок', () => {
  it('страницы и приглашение — начальные, возвращать нечего', () => {
    const company = fresh();

    expect(company.textOf('order', NURBOLAT)).toBe(STARTING_TEXTS.order);
    expect(company.textOf('invitation', NURBOLAT)).toBe(STARTING_INVITATION);
    expect(company.canRestore('order', NURBOLAT)).toBe(false);
    expectErr(
      company.restore('order', NURBOLAT, T0),
      'COMPANY_NOTHING_TO_RESTORE',
    );
  });
});

describe('начальное приглашение', () => {
  it('своё написали — его; вернули прежнее — снова начальное', () => {
    const company = edited('invitation', 'Привет от меня');
    expect(company.textOf('invitation', NURBOLAT)).toBe('Привет от меня');

    expectOk(company.restore('invitation', NURBOLAT, T0));
    expect(company.textOf('invitation', NURBOLAT)).toBe(STARTING_INVITATION);
  });

  it('прежний руководитель писал своё — новому начальное не подставляем', () => {
    const company = edited('invitation', 'Привет от меня');

    expect(company.textOf('invitation', ALIYA)).toBeUndefined();
  });
});

describe('CompanyAr.edit', () => {
  it('новый текст виден, событие говорит, кто и что правил, но не сам текст', () => {
    const company = edited('work', 'Приходи');

    expect(company.textOf('work', NURBOLAT)).toBe('Приходи');
    expect(company.pullEvents()).toEqual([
      {
        name: 'company.company.textEdited',
        payload: { companyId: ID, part: 'work', authorId: NURBOLAT },
      },
    ]);
  });

  it('тот же текст второй раз прежнего не затирает', () => {
    const company = edited('work', 'Раз', 'Два', 'Два');

    expectOk(company.restore('work', NURBOLAT, T0));
    expect(company.textOf('work', NURBOLAT)).toBe('Раз');
  });
});

describe('CompanyAr.restore', () => {
  it('меняет местами: повтор возвращает новый текст', () => {
    const company = edited('order', 'Новый');

    expectOk(company.restore('order', NURBOLAT, T0));
    expect(company.textOf('order', NURBOLAT)).toBe(STARTING_TEXTS.order);
    expectOk(company.restore('order', NURBOLAT, T0));
    expect(company.textOf('order', NURBOLAT)).toBe('Новый');
  });
});

describe('смена руководителя', () => {
  it('личное прежнего не видно и не вернуть, тексты страниц остаются', () => {
    const company = edited('invitation', 'Я Нурболат');
    expectOk(company.edit('work', '  Приходи ', NURBOLAT, T0));

    expect(company.textOf('invitation', ALIYA)).toBeUndefined();
    expect(company.canRestore('invitation', ALIYA)).toBe(false);
    expect(company.textOf('work', ALIYA)).toBe('Приходи');
    expect(company.canRestore('work', ALIYA)).toBe(true);
  });

  it('новый написал своё — «прежний» у него пусто, а не чужой текст', () => {
    const company = edited('invitation', 'Я Нурболат');
    expectOk(company.edit('invitation', 'Я Алия', ALIYA, T0));

    expect(company.textOf('invitation', ALIYA)).toBe('Я Алия');
    expectOk(company.restore('invitation', ALIYA, T0));
    expect(company.textOf('invitation', ALIYA)).toBeUndefined();
  });

  it('кто руководит, сейчас не узнать — видно последнее записанное', () => {
    const company = edited('invitation', 'Я Нурболат');

    expect(company.textOf('invitation', undefined)).toBe('Я Нурболат');
  });
});

describe('CompanyAr.announce', () => {
  /** Пять утра 30 декабря в Уральске и десять того же утра. */
  const TO = Date.UTC(2026, 11, 30);
  const MORNING = TO + 5 * 60 * 60 * 1000;
  const summary = {
    id: testUuid('summary'),
    day: '2026-12-29',
    to: TO,
    timeZone: 'Asia/Oral',
    made: 'model',
  };
  const day = { summaries: [summary], weeks: [], timeZone: 'Asia/Oral' };
  const week = {
    from: '2026-12-23',
    to: '2026-12-29',
    reports: [{ rows: [] }],
  };

  it('каждому организатору — своё событие, слов итога в нём нет', () => {
    const company = fresh();
    expect(company.reportToAnnounce(day, MORNING)).toEqual({ summary });

    expectOk(company.announce({ summary }, [NURBOLAT, ALIYA], MORNING));

    expect(company.pullEvents()).toEqual(
      [NURBOLAT, ALIYA].map((personId) => ({
        name: 'company.company.summaryAnnounced',
        payload: {
          companyId: ID,
          personId,
          summaryId: summary.id,
          day: '2026-12-29',
        },
      })),
    );
  });

  it('сказали — помнит и после записи; тексты остались начальными', () => {
    const company = fresh();
    expectOk(company.announce({ summary }, [NURBOLAT], MORNING));

    const again = CompanyAr.restore(company.snapshot());
    expect(again.reportToAnnounce(day, MORNING)).toBeUndefined();
    expect(again.textOf('order', NURBOLAT)).toBe(STARTING_TEXTS.order);
    expect(again.canRestore('order', NURBOLAT)).toBe(false);
  });

  it('неделя с последним днём — одно событие каждому, и помнит об обоих', () => {
    const company = fresh();
    const both = { ...day, weeks: [week] };
    expectOk(company.announce({ week, summary }, [NURBOLAT, ALIYA], MORNING));

    expect(company.pullEvents()).toEqual(
      [NURBOLAT, ALIYA].map((personId) => ({
        name: 'company.company.weekAnnounced',
        payload: {
          companyId: ID,
          personId,
          from: '2026-12-23',
          to: '2026-12-29',
          lastDay: { summaryId: summary.id, day: '2026-12-29' },
        },
      })),
    );
    const again = CompanyAr.restore(company.snapshot());
    expect(again.reportToAnnounce(both, MORNING)).toBeUndefined();
    expect(again.reportToAnnounce(day, MORNING)).toBeUndefined();
  });

  it('о дне сказали раньше — в событии недели его нет, отметка дня прежняя', () => {
    const company = fresh();
    expectOk(company.announce({ summary }, [NURBOLAT], MORNING));
    company.pullEvents();
    expectOk(company.announce({ week }, [NURBOLAT], MORNING));

    const [event] = company.pullEvents();
    expect(event?.payload).not.toHaveProperty('lastDay');
    expect(company.snapshot()).toMatchObject({
      announcedTo: TO,
      announcedWeek: '2026-12-29',
    });
  });
});
