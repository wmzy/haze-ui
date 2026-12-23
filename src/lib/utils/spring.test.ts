import { animateSpring, isSpringAtRest, stepSpring } from './spring';

describe('spring motion primitive', () => {
  it('moves toward the target and carries velocity across steps', () => {
    let state = { value: 100, velocity: 0 };
    for (let i = 0; i < 120; i += 1) {
      state = stepSpring(state, 0, 1 / 60);
    }
    expect(state.value).toBeLessThan(1);
    expect(isSpringAtRest(state, 0)).toBe(true);

    const withVelocity = stepSpring({ value: 0, velocity: 600 }, 0, 1 / 60);
    expect(withVelocity.value).toBeGreaterThan(0);
  });

  it('is interruptible and settles through requestAnimationFrame', async () => {
    const values: number[] = [];
    const stop = animateSpring({
      from: 100,
      to: 0,
      velocity: 200,
      onUpdate: (value) => values.push(value),
    });
    await new Promise((resolve) => setTimeout(resolve, 120));
    stop();
    expect(values.some((value) => value > 0)).toBe(true);

    const cancelled: number[] = [];
    let completed = false;
    const cancel = animateSpring({
      from: 50,
      to: 0,
      onUpdate: (value) => cancelled.push(value),
      onComplete: () => {
        completed = true;
      },
    });
    cancel();
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(completed).toBe(false);
  });

  it('skips animation synchronously when requested', () => {
    const values: number[] = [];
    let done = false;
    animateSpring({
      from: 30,
      to: 0,
      skip: () => true,
      onUpdate: (value) => values.push(value),
      onComplete: () => {
        done = true;
      },
    });
    expect(values).toEqual([0]);
    expect(done).toBe(true);
  });
});
