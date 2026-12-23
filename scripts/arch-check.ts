/**
 * `bun run arch:check` — контрактные проверки архитектуры (`ArchChecker`):
 * состав приложения (`AppDef`, поставщики с правилами и слоями) — из входа
 * графа `u7-dev.graph.ts`, каталоги слоёв — из `.dmg/config.json`
 * (`GenLayout.dirs()`, `layerDirs()`), раннеры-процессы — списком; файл
 * входа графа — `graph.app` того же конфига: его замыкание импортов не
 * доходит до реализаций (ARC-16, D-140).
 * Выход 1 — есть нарушения. `--strict` — незаполненные `TODO` в описаниях
 * Def тоже нарушения (MAN-01). Единственное исключение — `arch-exception.ts`.
 */
import { join } from 'node:path';
import { type ArchApp, ArchChecker, RULES_DOC } from 'dmg-core/arch';
import { GenLayout } from 'dmg-core/gen';
import { reportWithException } from './arch-exception';
import U7DevGraph from './u7-dev.graph';

const root = join(import.meta.dir, '..');
const layout = await GenLayout.read(root);

const app: ArchApp = {
  ...U7DevGraph,
  entry: 'contract',
  project: root,
  layout: layout.dirs(),
  layers: layout.layerDirs(),
  runners: ['cli', 'bot'].map((name) => join(root, 'runners', name, 'src')),
};

const checker = ArchChecker.of(app);
const lines = (found: ReturnType<typeof checker.check>) =>
  found.map((violation) => violation.format());

// Незаполненные TODO в Def — предупреждения; --strict делает их нарушениями.
const todos = lines(checker.todos());
const strict = process.argv.includes('--strict');
const report = reportWithException([
  ...lines(checker.check()),
  ...(strict ? todos : []),
]);
for (const line of strict ? [] : todos) console.log(`предупреждение: ${line}`);
for (const line of report.lines) console.log(line);
if (report.failed) console.log(`Правила по ID: ${RULES_DOC}`);
process.exitCode = report.failed ? 1 : 0;
