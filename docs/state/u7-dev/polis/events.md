<!-- dmg-core docs gen — не править -->

# События — [Полис (open-polis)](index.md) (внешний модуль)

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="polis/memberAccepted"></a>Человек принят `u7-dev/polis/polis/memberAccepted` | В компании новый член. Принят сразу с голосом — отдельного события о голосе нет. | name: polis.polis.memberAccepted; payload: { polisId: string (uuid) — Идентификатор компании; personId: string (uuid) — Идентификатор человека; voice: boolean — Сразу с голосом } |  |
| <a id="polis/memberExcluded"></a>Человек исключён `u7-dev/polis/polis/memberExcluded` | Руководитель исключил члена. Был голос — его тоже больше нет, отдельного события нет. | name: polis.polis.memberExcluded; payload: { polisId: string (uuid) — Идентификатор компании; personId: string (uuid) — Идентификатор человека } |  |
| <a id="polis/memberLeft"></a>Человек вышел `u7-dev/polis/polis/memberLeft` | Член вышел сам. Был голос — его тоже больше нет, отдельного события нет. | name: polis.polis.memberLeft; payload: { polisId: string (uuid) — Идентификатор компании; personId: string (uuid) — Идентификатор человека } |  |
| <a id="polis/registered"></a>Компания зарегистрирована `u7-dev/polis/polis/registered` | Появилась компания; кто зарегистрировал — её руководитель и первый член с голосом. | name: polis.polis.registered; payload: { polisId: string (uuid) — Идентификатор компании; leaderId: string (uuid) — Идентификатор руководителя } |  |
| <a id="polis/voiceGranted"></a>Голос дан `u7-dev/polis/polis/voiceGranted` | У члена компании появился голос. | name: polis.polis.voiceGranted; payload: { polisId: string (uuid) — Идентификатор компании; personId: string (uuid) — Идентификатор человека } |  |
| <a id="polis/voiceRevoked"></a>Голос снят `u7-dev/polis/polis/voiceRevoked` | Член компании остался без голоса, но остался членом. | name: polis.polis.voiceRevoked; payload: { polisId: string (uuid) — Идентификатор компании; personId: string (uuid) — Идентификатор человека } |  |
