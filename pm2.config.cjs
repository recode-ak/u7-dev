/**
 * Процесс бота под pm2; ставит его scripts/deploy.sh (порядок —
 * docs/guides/deploy.md). Переменные — в `.env.production` каталога.
 */
module.exports = {
  apps: [
    {
      name: 'u7-dev-bot',
      script: `${process.env.HOME}/.bun/bin/bun`,
      args: '--env-file=.env.production runners/bot/src/main.ts',
      interpreter: 'none',
      cwd: __dirname,
      instances: 1,
      exec_mode: 'fork',
      // Когда завис и Telegram, бот останавливается до полутора минут.
      kill_timeout: 100_000,
      // Отказ настройки или данных: повтор не поможет.
      stop_exit_codes: [3],
      // Код 1 — нет связи с Telegram: пробовать, пока не вернётся.
      restart_delay: 10_000,
      max_restarts: 10_000,
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    },
  ],
};
