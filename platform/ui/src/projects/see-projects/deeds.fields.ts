import * as v from 'valibot';
import { GoalCount } from './goal-count.fields';

// Итог, собранный из дел, — за день или за неделю. Чего нет, того поля нет:
// пустых списков и нулей не бывает, а слова состояний и промежутка даёт
// представление.

const count = (what: string) => v.pipe(v.number(), v.description(what));
const more = (what: string) =>
  v.pipe(
    v.optional(v.number()),
    v.description(`Сколько ещё ${what}; нет — видны все`),
  );

const KnownStep = v.picklist([
  'next',
  'started',
  'submitted',
  'accepted',
  'done',
  'stopped',
]);
const Step = v.pipe(
  v.optional(KnownStep),
  v.description(
    'Где стоит цель к концу промежутка; нет — состояние незнакомое',
  ),
);

const Earlier = v.pipe(
  v.optional(v.literal(true)),
  v.description('Закрыта до этого промежутка, но записи за него есть'),
);
const Silent = v.pipe(
  v.optional(v.literal(true)),
  v.description('Начата, а записей за неделю нет; в дне такого не говорим'),
);

const People = v.array(v.object({ name: v.optional(v.string()) }));

const Task = v.object({
  text: v.pipe(v.string(), v.description('Что нужно сделать')),
  by: v.pipe(
    v.optional(v.picklist(['nobody', 'person', 'agent', 'app'])),
    v.description(
      'Кто ведёт, а у сделанной — кто закрыл; нет — состояние незнакомое',
    ),
  ),
  name: v.pipe(
    v.optional(v.string()),
    v.description('Имя человека; у закрытой агентом — за кого он закрыл'),
  ),
});

const Goal = {
  name: v.pipe(v.string(), v.description('Цель, имя целиком')),
  tasks: v.pipe(
    v.optional(
      v.object({
        done: count('Сколько сделано за всё время'),
        total: count('Сколько всего'),
        today: count('Сколько сделано за этот промежуток'),
      }),
    ),
    v.description('Счёт задач; нет — их не было или цель закрыта'),
  ),
  due: v.pipe(
    v.optional(v.string()),
    v.description('Срок, словами; нет — не назван или цель закрыта'),
  ),
  brief: v.pipe(
    v.optional(v.string()),
    v.description('Начало рассказа, который прислало приложение'),
  ),
};

const Noted = v.pipe(
  v.optional(v.number()),
  v.description(
    'Сколько записей, кроме закрытых задач; есть, только когда, кроме состояния, сказать о цели нечего',
  ),
);

const RECORDS = 'Сколько записей, кроме закрытых задач';
const RecordsFields = {
  count: count(RECORDS),
  topic: v.pipe(
    v.optional(v.string()),
    v.description('Последняя тема; нет — все записи без темы'),
  ),
  more: count('Сколько ещё тем'),
};
const Records = v.object(RecordsFields);

const Blockers = v.pipe(
  v.optional(v.number()),
  v.description('Сколько живых помех; нет — ни одной'),
);

const Apart = v.pipe(
  v.optional(v.literal(true)),
  v.description('Внутри цели есть другие: счёт задач — только её самой'),
);

const Current = v.object({
  goals: v.pipe(
    v.optional(
      v.array(
        v.object({
          step: Step,
          earlier: Earlier,
          silent: Silent,
          ...Goal,
          apart: Apart,
          blockers: Blockers,
        }),
      ),
    ),
    v.description('Цели из «Текущих»: среди прочих их нет'),
  ),
  tasks: v.pipe(
    v.optional(
      v.object({
        done: count('Сколько сделано за промежуток'),
        left: count('Сколько осталось'),
      }),
    ),
    v.description('Задачи без цели: счёт, без названий'),
  ),
  records: v.pipe(
    v.optional(Records),
    v.description('Записанное без цели; у компании — и в её подразделениях'),
  ),
});

/** Проект или цель в итоге компании: без людей, задач и текста помех. */
const Project = v.object({
  ...Goal,
  name: v.pipe(v.string(), v.description('Проект или цель прямо в компании')),
  nothing: v.pipe(
    v.optional(v.picklist(['goals', 'open', 'data'])),
    v.description(
      'Целей не заводили; заводили, но открытых за неделю нет; приложение ничего не прислало',
    ),
  ),
  state: v.pipe(
    v.optional(v.object({ step: Step, earlier: Earlier })),
    v.description('Состояние цели прямо в компании; у проекта нет'),
  ),
  silent: Silent,
  noted: Noted,
  apart: Apart,
  records: v.pipe(
    v.optional(v.number()),
    v.description(`${RECORDS}: на саму цель, когда целей внутри не показать`),
  ),
  groups: v.pipe(
    v.optional(
      v.array(
        v.object({
          step: Step,
          earlier: Earlier,
          silent: Silent,
          goals: v.array(v.object(Goal)),
          total: count('Сколько их всего, и непоместившихся'),
        }),
      ),
    ),
    v.description('Цели внутри, по состояниям'),
  ),
  moreGoals: more('целей внутри'),
  steps: v.pipe(
    v.optional(
      v.array(
        v.object({ step: KnownStep, count: count('Сколько целей в нём') }),
      ),
    ),
    v.description(
      'Счёт целей по состояниям, с непоместившимися; видимых «Текущих» и закрытых до этого промежутка в нём нет',
    ),
  ),
  current: v.pipe(v.optional(Current), v.description('Его «Текущие»')),
  counted: v.pipe(
    v.optional(GoalCount),
    v.description(
      'Счёт принятого за всё время; бывает у строки прежней недели',
    ),
  ),
  blockers: Blockers,
});

export const Deeds = v.object({
  state: v.pipe(
    v.optional(
      v.object({
        step: v.pipe(
          v.optional(KnownStep),
          v.description(
            'Нет — незнакомое, известно лишь, что закрыта до этого промежутка',
          ),
        ),
        earlier: Earlier,
        yours: v.pipe(
          v.optional(v.literal(true)),
          v.description('Цель сдана, и принять её вправе сам читатель'),
        ),
        people: v.pipe(
          v.optional(People),
          v.description(
            'Кто ведёт; у сданной — кто примет, у принятой — принял',
          ),
        ),
      }),
    ),
    v.description(
      'Состояние цели, о которой итог; нет — итог о проекте или состояние незнакомое',
    ),
  ),
  groups: v.pipe(
    v.optional(
      v.array(
        v.object({
          step: Step,
          earlier: Earlier,
          goals: v.array(v.object({ ...Goal, silent: Silent })),
        }),
      ),
    ),
    v.description(
      'Цели внутри, по состояниям; закрытые до этого промежутка — одной группой, последней',
    ),
  ),
  moreGoals: more('целей внутри'),
  tasks: v.pipe(
    v.optional(
      v.object({
        apart: v.pipe(
          v.optional(v.literal(true)),
          v.description(
            'Внутри цели есть другие: эти задачи — только её самой, не все',
          ),
        ),
        done: v.pipe(
          v.optional(v.array(Task)),
          v.description('Сделанные за промежуток'),
        ),
        moreDone: more('сделано за промежуток'),
        open: v.pipe(v.optional(v.array(Task)), v.description('Открытые')),
        left: v.pipe(
          v.optional(v.number()),
          v.description('Сколько открыто всего, и непоместившихся'),
        ),
      }),
    ),
    v.description('Задачи цели, о которой итог'),
  ),
  topics: v.pipe(
    v.optional(
      v.array(
        v.object({
          topic: v.pipe(
            v.optional(v.string()),
            v.description('Над чем работали; нет — записи без темы'),
          ),
          text: v.pipe(v.string(), v.description('Последняя запись')),
          people: v.pipe(v.optional(People), v.description('Чьи записи')),
        }),
      ),
    ),
    v.description(
      'Темы работы; видны, когда за промежуток не закрыто ни одной задачи',
    ),
  ),
  moreTopics: more('тем'),
  blockers: v.pipe(
    v.optional(
      v.object({
        shown: v.array(
          v.object({
            text: v.pipe(v.string(), v.description('Что мешает, как записано')),
            place: v.pipe(
              v.optional(v.string()),
              v.description('Цель, где мешает; нет — та, о ком итог'),
            ),
            said: v.pipe(v.string(), v.description('Когда сказали, словами')),
          }),
        ),
        more: count('Сколько помех не поместилось'),
      }),
    ),
    v.description('Что мешает, только живое'),
  ),
  records: v.pipe(
    v.optional(
      v.object({
        ...RecordsFields,
        apart: v.pipe(
          v.optional(v.literal(true)),
          v.description('Внутри цели есть другие: записи — только её самой'),
        ),
      }),
    ),
    v.description(
      'Записанное на саму цель, когда внутри неё есть другие или больше сказать о ней нечего',
    ),
  ),
  projects: v.pipe(
    v.optional(v.array(Project)),
    v.description(
      'Проекты внутри — компании или проекта; в дне только те, где что-то двигалось',
    ),
  ),
  moreProjects: more('проектов'),
  current: v.pipe(
    v.optional(Current),
    v.description('«Текущие»: бывают у компании и у проекта со своей'),
  ),
});

export type Deeds = v.InferOutput<typeof Deeds>;
