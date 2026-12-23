/**
 * Вход `dmg-core graph` (`bun run graph`): документ графа приложения
 * `.dmg/graph.json`. Поставщиков графа сверх домена добавляй в `providers`.
 */
import { BotGraph } from '@u7-dev/bot/graph';
import { U7DevAppDef } from '@u7-dev/domain';
import type { GraphApp } from 'dmg-core/graph';

export default {
  def: U7DevAppDef,
  ...BotGraph,
} satisfies GraphApp;
