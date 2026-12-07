import { expect, test, vi } from 'vitest';
import { runBuildSteps } from './build-steps.ts';

test('every build step runs in order', async () => {
  const order = [];
  const finished = await runBuildSteps(
    [
      () => order.push('scenery'),
      async () => {
        order.push('fleet');
      },
      () => order.push('stories'),
    ],
    () => false,
  );
  expect(order).toEqual(['scenery', 'fleet', 'stories']);
  expect(finished).toBe(true);
});

test('no step starts after a teardown during a yield', async () => {
  let disposed = false;
  const ran = [];
  const finished = await runBuildSteps(
    [
      () => ran.push('scenery'),
      async () => {
        // The host is destroyed while this step yields.
        await Promise.resolve();
        disposed = true;
        ran.push('fleet');
      },
      () => ran.push('stories'),
      () => ran.push('figures'),
    ],
    () => disposed,
  );
  expect(ran).toEqual(['scenery', 'fleet']);
  expect(finished).toBe(false);
});

test('a teardown during the last step reports a failed build', async () => {
  let disposed = false;
  const finished = await runBuildSteps(
    [
      async () => {
        await Promise.resolve();
        disposed = true;
      },
    ],
    () => disposed,
  );
  expect(finished).toBe(false);
});

test('no step runs when the host is destroyed first', async () => {
  const step = vi.fn();
  const finished = await runBuildSteps([step], () => true);
  expect(step).not.toHaveBeenCalled();
  expect(finished).toBe(false);
});

test('a step error stops the build and reaches the caller', async () => {
  const ran = [];
  await expect(
    runBuildSteps(
      [
        () => ran.push('scenery'),
        () => {
          throw new Error('paint failed');
        },
        () => ran.push('stories'),
      ],
      () => false,
    ),
  ).rejects.toThrow('paint failed');
  expect(ran).toEqual(['scenery']);
});

test('onStep reports progress after each completed step', async () => {
  const updates = [];
  const finished = await runBuildSteps(
    [() => undefined, async () => Promise.resolve(), () => undefined],
    () => false,
    (done, total) => updates.push([done, total]),
  );
  expect(finished).toBe(true);
  expect(updates).toEqual([
    [1, 3],
    [2, 3],
    [3, 3],
  ]);
});

test('onStep does not fire when teardown happens during a step', async () => {
  let disposed = false;
  const updates = [];
  const finished = await runBuildSteps(
    [
      () => undefined,
      async () => {
        await Promise.resolve();
        disposed = true;
      },
      () => undefined,
    ],
    () => disposed,
    (done, total) => updates.push([done, total]),
  );
  expect(finished).toBe(false);
  expect(updates).toEqual([[1, 3]]);
});
