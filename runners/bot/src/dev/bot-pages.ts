/**
 * `bun run bot:pages` — все страницы заполненного бота, до которых доходит
 * новый человек: путь, текст и кнопки. Их читают персоны до живого просмотра.
 */
import { type App, devCompany } from '@u7-dev/assembly';
import { testUuid } from 'dmg-core/testing';
import { person } from 'open-users/connect';
import {
  addGoals,
  botWorld,
  PERSONS,
  POLIS_ID,
  sayAs,
} from '../bot-world.fixture';
import { BAKERY, devGoals, devProjects } from './dev-projects';

const leader = testUuid('nurbolat');
const member = testUuid('nurlan');
const { nurbolat, nurlan } = PERSONS;

let app: App | undefined;
const world = await botWorld(
  () => {
    return {
      people: [
        person({
          uuid: leader,
          name: nurbolat.name,
          telegramId: nurbolat.telegram,
          nick: '0_nurbolat',
        }),
      ],
    };
  },
  (now) => ({
    app: 'u7-dev',
    companies: [
      {
        ...devCompany(POLIS_ID),
        leader: { personId: leader, name: nurbolat.name },
        members: [{ personId: member, name: nurlan.name, voice: false }],
      },
    ],
    projects: devProjects({ polisId: POLIS_ID, leader, member }, now),
  }),
  undefined,
  (made) => {
    app = made;
  },
);
if (app === undefined) throw new Error('приложение не собрано');
await addGoals(app, BAKERY, devGoals(Date.now()), member);

/** «Назад» уже пройдено, а «Выбрать дни» ждёт ввода: его держит кейс. */
const CLOSED = ['Назад', 'Выбрать дни'];

const seen = new Set<string>();
const queue: string[][] = [[]];
for (let path = queue.shift(); path !== undefined; path = queue.shift()) {
  await sayAs(world, 'saule', { first_name: 'Гость' });
  const guest = world.person('saule');
  for (const label of path) await guest.press(label);
  const { text, keyboard } = guest.last();
  if (seen.has(text)) continue;
  seen.add(text);
  const rows = keyboard.map((row) =>
    row.map((button) => `[${button.text}]`).join(' '),
  );
  const way = ['/start', ...path.map((label) => `[${label}]`)].join(' → ');
  console.log(`\n===== ${way}\n\n${text}\n\n${rows.join('\n')}`);
  for (const label of guest.labels()) {
    if (!CLOSED.includes(label)) queue.push([...path, label]);
  }
}
await world.cleanup();
