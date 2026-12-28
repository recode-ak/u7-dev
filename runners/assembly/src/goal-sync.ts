/** Пауза перед повтором, мс: пятая и дальше — последняя. */
const PAUSES = [5_000, 15_000, 60_000, 300_000] as const;

/**
 * Сверка по событию, пока не удастся: событие уже принято и второй раз не
 * придёт, а сверки по расписанию человек ждал бы до часа. Повтор один на все события.
 */
export class GoalSync {
  private timer: ReturnType<typeof setTimeout> | undefined;
  private failures = 0;
  private stopped = false;

  constructor(
    /** Удалась ли сверка; бросок — не удалась. */
    private readonly sync: () => Promise<boolean>,
    private readonly pauses: readonly number[] = PAUSES,
  ) {}

  async run(): Promise<void> {
    if (this.stopped) return;
    const done = await this.sync().catch(() => false);
    clearTimeout(this.timer);
    if (done) {
      this.failures = 0;
      return;
    }
    if (this.stopped) return;
    const pause = this.pauses[Math.min(this.failures, this.pauses.length - 1)];
    this.failures += 1;
    this.timer = setTimeout(() => void this.run(), pause);
  }

  stop(): void {
    this.stopped = true;
    clearTimeout(this.timer);
  }
}
