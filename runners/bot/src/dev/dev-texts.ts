import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

const PHONE = /^\+\d{11,15}$/;
/** Номер заведомо ничей. */
export const DEV_PHONE = '+70000000000';

type Filled = {
  readonly dataDir: string;
  readonly polisId: string;
  readonly leader: string;
  readonly phone: string;
};

/**
 * Телефон и срок ответа руководителя, будто он их уже написал: тестовый бот
 * сразу показывает то, что увидят люди. Остальные тексты — начальные.
 */
export const devTexts = (
  { dataDir, polisId, leader, phone }: Filled,
  now: number,
): void => {
  if (!PHONE.test(phone)) throw new Error('BOT_DEV_PHONE: не номер');
  const own = (text: string) => ({ text, authorId: leader });
  const company = {
    uuid: polisId,
    createdAt: now,
    updatedAt: now,
    version: 1,
    status: 'active',
    texts: {
      phone: own(phone),
      replyTime: own('Обычно отвечаю в тот же день.'),
    },
  };
  writeFileSync(
    join(dataDir, 'company.company.json'),
    JSON.stringify([company]),
  );
};
