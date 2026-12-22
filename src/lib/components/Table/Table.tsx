import type { ReactNode, Ref } from 'react';
import type { TableClassNames } from './TableContext';

import { css } from '@linaria/core';

import { compact } from '../../tokens/density';
import { spacing } from '../../tokens/spacing';
import { useConfigDefaults, useConfigDensity } from '../ConfigProvider/useConfigDefaults';

import { TableClassNamesProvider } from './TableContext';
import { baseStyle, borderedStyle, stripedStyle } from './table-styles';

type TableProps = {
  striped?: boolean;
  bordered?: boolean;
  classNames?: TableClassNames;
  className?: string;
  children: ReactNode;
  ref?: Ref<HTMLTableElement>;
};

const wrapper = css`
  overflow-x: auto;
`;

export default function Table({
  striped,
  bordered,
  classNames,
  className,
  children,
  ref,
}: TableProps) {
  const config = useConfigDefaults('Table');
  const resolvedStriped = striped ?? config.striped ?? false;
  const resolvedBordered = bordered ?? config.bordered ?? false;

  const density = useConfigDensity();
  const compactIsland = density === 'compact';

  return (
    <TableClassNamesProvider value={classNames}>
      <div x-class={[wrapper, classNames?.wrapper]} data-slot="table-container">
        <table
          ref={ref}
          data-slot="table"
          x-class={[
            baseStyle,
            resolvedStriped && stripedStyle,
            resolvedBordered && borderedStyle,
            compactIsland && spacing,
            compactIsland && compact,
            className,
          ]}
        >
          {children}
        </table>
      </div>
    </TableClassNamesProvider>
  );
}

export type { TableProps };
