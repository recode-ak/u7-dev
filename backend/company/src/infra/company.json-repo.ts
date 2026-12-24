import { existsSync, readFileSync } from 'node:fs';
import { CompanyAr, CompanyArDef } from '@u7-dev/domain/company';
import { JsonFile, type StoredRecord, VersionedRepository } from 'dmg-core/app';
import * as v from 'valibot';
import type { CompanyRepo } from '../company/company.repo';

const Rows = v.array(CompanyArDef.state);

/**
 * Агрегаты в JSON-файле (D-36, D-118): массив снапшотов. Только хранение —
 * состояние разбирает схема Def, агрегат восстанавливает `CompanyAr.restore`.
 * Запись — под замком: чтение → сверка версии → запись атомарны в процессе;
 * файл — через `JsonFile`.
 */
export class CompanyJsonRepo
  extends VersionedRepository<CompanyAr>
  implements CompanyRepo
{
  readonly aggregate = CompanyArDef;
  private readonly file: JsonFile;

  constructor(filePath: string) {
    super();
    this.file = new JsonFile(filePath);
  }

  /**
   * Для сборки: негодный файл — исключение сразу, иначе бот поднялся бы, а
   * страницы компании не открывались.
   */
  static opened(filePath: string): CompanyJsonRepo {
    CompanyJsonRepo.check(filePath);
    return new CompanyJsonRepo(filePath);
  }

  /** Значений в ошибке нет: среди текстов — телефон руководителя. */
  private static check(path: string): void {
    if (!existsSync(path)) return;
    const text = readFileSync(path, 'utf8');
    let raw: unknown;
    try {
      raw = JSON.parse(text);
    } catch {
      throw CompanyJsonRepo.broken(path, 'не JSON');
    }
    if (!v.is(Rows, raw))
      throw CompanyJsonRepo.broken(path, 'записи не по схеме');
  }

  private static broken(path: string, reason: string): Error {
    return new Error(
      `${path}: тексты компании испорчены (${reason}). Верни файл из резервной копии.`,
    );
  }

  async findById(uuid: string): Promise<CompanyAr | undefined> {
    const row = (await this.rows()).find((r) => r.uuid === uuid);
    return row && CompanyAr.restore(row);
  }

  protected async stored(uuid: string): Promise<StoredRecord | undefined> {
    return (await this.rows()).find((r) => r.uuid === uuid);
  }

  protected async write(ar: CompanyAr): Promise<void> {
    const next = (await this.rows()).filter((r) => r.uuid !== ar.uuid);
    next.push(ar.snapshot());
    await this.file.write(next);
  }

  private async rows() {
    const raw = await this.file.read();
    return raw === undefined ? [] : v.parse(Rows, raw);
  }
}
