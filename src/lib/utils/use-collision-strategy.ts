import type { CollisionPadding, CollisionStrategy } from './collision';

import { useMemo } from 'react';


import { toCollisionStrategy } from './collision';

export function useCollisionStrategy(
  collisionPadding?: CollisionPadding
): CollisionStrategy | undefined {
  return useMemo(
    () => toCollisionStrategy(collisionPadding),
    [collisionPadding]
  );
}
