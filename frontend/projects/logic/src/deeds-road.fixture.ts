import { CoreErrors, ErrorDef, err } from 'dmg-core';
import { Trace } from 'dmg-core/app';
import { RuntimeKit } from 'dmg-ui/testing/fixtures';
import * as v from 'valibot';
import type { projectsKit } from './projects-kit.fixture';

/** open-polis молчит. */
export const SILENT = err(
  ErrorDef.serialize(CoreErrors.SERVICE_UNAVAILABLE.make({ service: 'polis' })),
);

type Kit = ReturnType<typeof projectsKit>['kit'];
type Params = Readonly<Record<string, unknown>>;
/** Адрес, каким он лежит в сообщении: имя экрана и параметры. */
export type Place = { readonly screen: string; readonly params: Params };

const Moved = v.object({
  address: v.object({ screen: v.string(), params: v.looseObject({}) }),
});

/** Дорога человека по разделу: открыть по адресу, посмотреть, нажать. */
export const roadOf = (kit: Kit, reader?: string) => {
  const open = async (address: Place) => {
    const found = await kit.runtime.restore(
      { address, revision: 0 },
      RuntimeKit.options(
        reader === undefined
          ? {}
          : { subject: { uuid: reader, hasRole: () => false } },
      ),
    );
    if (!found.ok) throw new Error(JSON.stringify(found.error));
    return found.value;
  };
  return {
    data: async (address: Place): Promise<unknown> =>
      (await open(address)).view().data,
    names: async (address: Place) =>
      (await open(address)).view().actions.map(({ name }) => name),
    /** Куда привело нажатие. */
    go: async (address: Place, action: string, input: object = {}) => {
      const screen = await open(address);
      const moved = await screen.act({
        action,
        input,
        revision: screen.view().revision,
        confirmed: true,
        trace: Trace.fromRequest({ requestId: 'r-1' }),
      });
      return v.parse(Moved, moved).address;
    },
  };
};
