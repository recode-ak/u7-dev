import * as v from 'valibot';

// Итог, собранный из дел. Чего нет, того поля нет: пустых списков и нулей не
// бывает, а слова состояний даёт представление.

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
  v.description('Где стоит цель к концу дня; нет — состояние незнакомое'),
);

const Earlier = v.pipe(
  v.optional(v.literal(true)),
  v.description('Закрыта до этого дня, но записи за него есть'),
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
        today: count('Сколько сделано за этот день'),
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

const Records = v.object({
  count: count('Сколько записей, кроме закрытых задач'),
  topic: v.pipe(
    v.optional(v.string()),
    v.description('Последняя тема; нет — все записи без темы'),
  ),
  more: count('Сколько ещё тем'),
});

export const Deeds = v.object({
  state: v.pipe(
    v.optional(
      v.object({
        step: v.pipe(
          v.optional(KnownStep),
          v.description('Нет — незнакомое, известно лишь, что закрыта раньше'),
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
          goals: v.array(v.object(Goal)),
        }),
      ),
    ),
    v.description(
      'Цели внутри, по состояниям; закрытые раньше — одной группой, последней',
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
          v.description('Сделанные за день'),
        ),
        moreDone: more('сделано за день'),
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
      'Темы работы; видны, когда за день не закрыто ни одной задачи',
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
    v.optional(Records),
    v.description('Записанное на саму цель, когда внутри неё есть другие'),
  ),
  current: v.pipe(
    v.optional(
      v.object({
        goals: v.pipe(
          v.optional(
            v.array(v.object({ step: Step, earlier: Earlier, ...Goal })),
          ),
          v.description('Цели из «Текущих»: среди прочих их нет'),
        ),
        tasks: v.pipe(
          v.optional(
            v.object({
              done: count('Сколько сделано за день'),
              left: count('Сколько осталось'),
            }),
          ),
          v.description('Задачи «Текущих»: без названий'),
        ),
        records: v.optional(Records),
      }),
    ),
    v.description('«Текущие»: бывают у проекта со своей компанией'),
  ),
});

export type Deeds = v.InferOutput<typeof Deeds>;
