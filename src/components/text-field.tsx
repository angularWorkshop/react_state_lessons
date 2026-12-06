import { useAtom, type WritableAtom } from 'jotai';
import type { ReactElement } from 'react';

import { countRender } from '../render-counts';

type Props = {
  label: string;
  atom: WritableAtom<string, [string], void>;
};

export function TextField({ label, atom }: Props): ReactElement {
  countRender(label);
  const [value, setValue] = useAtom(atom);

  return (
    <label className="row">
      {label} <input value={value} onChange={(event) => setValue(event.target.value)} />
    </label>
  );
}
