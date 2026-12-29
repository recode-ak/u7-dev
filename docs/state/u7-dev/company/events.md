<!-- dmg-core docs gen — не править -->

# События — [Компания](index.md)

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="company/summaryAnnounced"></a>Пора сказать об итоге дня `u7-dev/company/company/summaryAnnounced` | Итог дня компании собран, и настало утро: об этом говорят организатору, каждому своё событие. | name: company.company.summaryAnnounced; payload: { companyId: string (uuid) — Идентификатор компании; personId: string (uuid) — Идентификатор организатора; summaryId: string (uuid) — Идентификатор итога дня; day: string (date) — За какой день итог } | ← Публикует: [Сказать об итоге дня](index.md#announceSummary)<br>← Уведомляется событием: [Итог дня](../../u7DevUi/projects/daySummary.md) |
| <a id="company/textEdited"></a>Текст изменён `u7-dev/company/company/textEdited` | Руководитель записал новый текст части «Приёмной». | name: company.company.textEdited; payload: { companyId: string (uuid) — Идентификатор компании; part: "invitation" \| "order" \| "orderContact" \| "work" \| "workContact" \| "howWeWork" — Часть «Приёмной»; authorId: string (uuid) — Идентификатор того, кто правил } | ← Публикует: [Изменить текст](editText.md) |
| <a id="company/textRestored"></a>Возвращён прежний текст `u7-dev/company/company/textRestored` | Руководитель вернул прежний текст части «Приёмной». | name: company.company.textRestored; payload: { companyId: string (uuid) — Идентификатор компании; part: "invitation" \| "order" \| "orderContact" \| "work" \| "workContact" \| "howWeWork" — Часть «Приёмной»; authorId: string (uuid) — Идентификатор того, кто правил } | ← Публикует: [Вернуть прежний текст](restoreText.md) |
