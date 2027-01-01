import { describe, expect, it } from 'bun:test';
import { testUuid } from 'dmg-core/testing';
import { mainStory } from './contract';

const words = { text: 'Собрали корзину.', at: 0 };
const person = { personId: testUuid('nurlan') };

describe('mainStory', () => {
  it('первый со словами или строками', () => {
    expect(mainStory([{ words }, { rows: [] }])).toEqual({ words });
    expect(mainStory([{ rows: [] }])).toEqual({ rows: [] });
  });

  it('о труде одного человека и стёртый — мимо', () => {
    expect(mainStory([{ person, words }, {}, { rows: [] }])).toEqual({
      rows: [],
    });
    expect(mainStory([{ person, words }, {}])).toBeUndefined();
  });

  it('из дел и тихий — слов в них нет, а говорить есть о чём', () => {
    const deeds = { count: 3 };
    expect(mainStory([{}, { deeds }])).toEqual({ deeds });
    expect(mainStory([{}, { quiet: true }])).toEqual({ quiet: true });
    expect(mainStory([{ person, deeds }])).toBeUndefined();
  });
});
