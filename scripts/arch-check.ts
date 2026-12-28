/**
 * `bun run arch:check` — контрактные проверки архитектуры (`ArchChecker`):
 * состав приложения (`AppDef`, поставщики с правилами и слоями) — из входа
 * графа `u7-dev.graph.ts`, каталоги слоёв — из `.dmg/config.json`
 * (`GenLayout.dirs()`, `layerDirs()`), раннеры-процессы — списком; файл
 * входа графа — `graph.app` того же конфига: его замыкание импортов не
 * доходит до реализаций (ARC-16, D-140).
 * Выход 1 — есть нарушения. `--strict` — незаполненные `TODO` в описаниях
 * Def тоже нарушения (MAN-01).
 */
import { join } from 'node:path';
import { type ArchApp, reportArchCheck } from 'dmg-core/arch';
import { GenLayout } from 'dmg-core/gen';
import U7DevGraph from './u7-dev.graph';

const root = join(import.meta.dir, '..');
const layout = await GenLayout.read(root);

const app: ArchApp = {
  ...U7DevGraph,
  entry: 'contract',
  project: root,
  layout: layout.dirs(),
  layers: layout.layerDirs(),
  debt: { root, code: 'docs/roadmap/debt.md', idPrefix: 'C-DEBT' },
  runners: ['cli', 'bot'].map((name) => join(root, 'runners', name, 'src')),
};

// Незаполненные TODO в Def — предупреждения; --strict делает их нарушениями.
process.exitCode = reportArchCheck([app], (line) => console.log(line), {
  strict: process.argv.includes('--strict'),
});
