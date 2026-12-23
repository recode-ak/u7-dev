import type { CompanySummary } from '@u7-dev/ui';

/**
 * Сведения о компании — единственное место, где раздел их читает. Читать пока
 * неоткуда: подключения open-polis нет (agora R-105), ответ всегда «не
 * прочитать». Появится — здесь встанут `getPolis` и место человека среди
 * членов; экраны и представления полный вид уже знают.
 */
export const companyFacts = async (): Promise<CompanySummary | undefined> =>
  undefined;
