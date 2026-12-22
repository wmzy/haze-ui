import { floatingPlacementClasses, supportsNativePopover } from './floating';

describe("floatingPlacementClasses: 'bottom-span' is 'bottom'", () => {
  const tiers = [
    { native: false, anchored: false },
    { native: true, anchored: false },
    { native: true, anchored: true },
  ] as const;

  beforeEach(() => {
    expect(supportsNativePopover()).toBe(false);
  });

  it.each(tiers)('shares the class on the $native/$anchored tier', (tier) => {
    expect(floatingPlacementClasses(tier, 'bottom-span')).toEqual(
      floatingPlacementClasses(tier, 'bottom')
    );
  });

  it.each([
    { native: false, anchored: false },
    { native: true, anchored: true },
  ])('stays distinct from bottom-end on the $native/$anchored tier', (tier) => {
    expect(floatingPlacementClasses(tier, 'bottom-span')).not.toEqual(
      floatingPlacementClasses(tier, 'bottom-end')
    );
  });

  it('keeps the physical anchored map under test', () => {
    const anchored = { native: true, anchored: true };
    expect(floatingPlacementClasses(anchored, 'bottom-end', 'rtl')).toEqual(
      floatingPlacementClasses(anchored, 'bottom')
    );
  });
});
