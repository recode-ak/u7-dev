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
  it('страницы и приглашение — начальные, телефона нет, возвращать нечего', () => {
    const company = fresh();

    expect(company.textOf('order', NURBOLAT)).toBe(STARTING_TEXTS.order);
    expect(company.textOf('invitation', NURBOLAT)).toBe(STARTING_INVITATION);
    expect(company.textOf('phone', NURBOLAT)).toBeUndefined();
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

  it.each([
    ['+70000000001', '+70000000001'],
    ['+7 (000) 000-00-01', '+70000000001'],
    ['8 (000) 000-00-01', '+70000000001'],
  ])('телефон %s — номером с плюсом, без пробелов', (typed, phone) => {
    expect(edited('phone', typed).textOf('phone', NURBOLAT)).toBe(phone);
  });

  it.each(['8000000000', '+7000', 'позвони мне', '+7000000000a'])(
    'телефон «%s» — отказ, прежний цел',
    (typed) => {
      const company = edited('phone', '+70000000000');

      expectErr(
        company.edit('phone', typed, NURBOLAT, T0),
        'COMPANY_BAD_PHONE',
      );
      expect(company.textOf('phone', NURBOLAT)).toBe('+70000000000');
    },
  );
});

describe('CompanyAr.restore', () => {
  it('меняет местами: повтор возвращает новый текст', () => {
    const company = edited('order', 'Новый');

    expectOk(company.restore('order', NURBOLAT, T0));
    expect(company.textOf('order', NURBOLAT)).toBe(STARTING_TEXTS.order);
    expectOk(company.restore('order', NURBOLAT, T0));
    expect(company.textOf('order', NURBOLAT)).toBe('Новый');
  });

  it('прежде было пусто — телефона снова нет', () => {
    const company = edited('phone', '+70000000000');

    expectOk(company.restore('phone', NURBOLAT, T0));
    expect(company.textOf('phone', NURBOLAT)).toBeUndefined();
  });
});

describe('смена руководителя', () => {
  it('личное прежнего не видно и не вернуть, тексты страниц остаются', () => {
    const company = edited('invitation', 'Я Нурболат');
    expectOk(company.edit('work', 'Приходи', NURBOLAT, T0));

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
    const company = edited('phone', '+70000000000');

    expect(company.textOf('phone', undefined)).toBe('+70000000000');
  });
});
