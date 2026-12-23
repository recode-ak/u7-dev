/** Переменные окружения раннера: словарь, как `process.env`. */
export type EnvVars = Readonly<Record<string, string | undefined>>;

/**
 * Раннер-процесс, чьё окружение разбираем: файлы людей в каталоге данных у
 * каждого процесса свои — двое на одном файле теряют записи.
 */
export type RunnerName = 'cli' | 'bot';
