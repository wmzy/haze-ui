import type { IconProps, MenuDataItem } from '@/lib';

import { css } from '@linaria/core';
import { PackageOpen, Rocket, Trash2 } from 'lucide-react';
import { MdRocketLaunch } from 'react-icons/md';
import { FiSearch } from 'react-icons/fi';

import { Button, Empty, Icon, Menu, Result } from '@/lib';



// eslint-disable-next-line react-refresh/only-export-components -- the set is the recipe: this whole file is shown via ?raw, and the export lets the test assert the glyph mapping directly (TagGroup / Schedule 同款 suppression)
export const APP_ICONS = {
  deploy: Rocket,
  discard: Trash2,
  empty: PackageOpen,
} satisfies Record<string, NonNullable<IconProps['icon']>>;

export type AppIconName = keyof typeof APP_ICONS;

export function AppIcon({
  name,
  size = 'md',
}: {
  name: AppIconName;
  size?: IconProps['size'];
}) {
  const Glyph = APP_ICONS[name];
  return <Icon icon={Glyph} size={size} />;
}


const demoColumn = css`
  display: flex;
  flex-direction: column;
  gap: var(--haze-space-4);
  width: 100%;
`;

const demoRow = css`
  display: flex;
  align-items: center;
  gap: var(--haze-space-3);
  flex-wrap: wrap;
`;

const demoMenuItems = [
  {
    type: 'item',
    label: 'Deploy revision',
    icon: <AppIcon name='deploy' size='sm' />,
    kbdLabel: '⇧D',
  },
  {
    type: 'item',
    label: 'Search docs',
    icon: (
      <Icon size='sm'>
        <FiSearch />
      </Icon>
    ),
    kbdLabel: '/',
  },
  { type: 'divider' },
  {
    type: 'item',
    label: 'Discard draft',
    icon: <AppIcon name='discard' size='sm' />,
    danger: true,
  },
] satisfies MenuDataItem[];

function SetDemo() {
  return (
    <div className={demoRow}>
      <Button variant='outline'>
        <AppIcon name='deploy' /> Deploy
      </Button>
      <Button variant='ghost' square aria-label='Discard draft'>
        <AppIcon name='discard' />
      </Button>
      <Menu
        trigger={
          <Button variant='outline'>
            <AppIcon name='deploy' /> Actions
          </Button>
        }
        items={demoMenuItems}
      />
    </div>
  );
}

function FillSetDemo() {
  return (
    <div className={demoRow}>
      <Button variant='outline'>
        <MdRocketLaunch /> Material, bare
      </Button>
      <Button variant='outline'>
        <Icon size='sm'>
          <FiSearch />
        </Icon>
        Feather via children
      </Button>
    </div>
  );
}

function ResultDemo() {
  return (
    <Result
      icon={<AppIcon name='deploy' size='lg' />}
      title='Deployment live'
      subTitle='v2.4.0 — built 42 seconds ago'
      extra={
        <Button size='sm' variant='outline'>
          Open app
        </Button>
      }
    />
  );
}

function EmptyDemo() {
  return (
    <Empty
      image={<AppIcon name='empty' size='lg' />}
      description='No deployments yet'
    >
      <Button size='sm' variant='outline'>
        Create one
      </Button>
    </Empty>
  );
}

export function IconEcosystemDemo() {
  return (
    <div className={demoColumn}>
      <SetDemo />
      <FillSetDemo />
      <ResultDemo />
      <EmptyDemo />
    </div>
  );
}
