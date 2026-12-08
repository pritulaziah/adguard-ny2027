import { expect, test, vi } from 'vitest';
import { runBuildSteps } from './build-steps.ts';

test('every build step runs in order', async () => {
  const order = [];
  const finished = await runBuildSteps(
    [
      { run: () => order.push('scenery') },
      {
        run: async () => {
          order.push('fleet');
        },
      },
      { run: () => order.push('stories') },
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
      { run: () => ran.push('scenery') },
      {
        run: async () => {
          // The host is destroyed while this step yields.
          await Promise.resolve();
          disposed = true;
          ran.push('fleet');
        },
      },
      { run: () => ran.push('stories') },
      { run: () => ran.push('figures') },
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
      {
        run: async () => {
          await Promise.resolve();
          disposed = true;
        },
      },
    ],
    () => disposed,
  );
  expect(finished).toBe(false);
});

test('no step runs when the host is destroyed first', async () => {
  const step = vi.fn();
  const finished = await runBuildSteps([{ run: step }], () => true);
  expect(step).not.toHaveBeenCalled();
  expect(finished).toBe(false);
});

test('a step error stops the build and reaches the caller', async () => {
  const ran = [];
  await expect(
    runBuildSteps(
      [
        { run: () => ran.push('scenery') },
        {
          run: () => {
            throw new Error('paint failed');
          },
        },
        { run: () => ran.push('stories') },
      ],
      () => false,
    ),
  ).rejects.toThrow('paint failed');
  expect(ran).toEqual(['scenery']);
});

test('onStep reports progress after each completed step', async () => {
  const updates = [];
  const finished = await runBuildSteps(
    [{ run: () => undefined }, { run: async () => Promise.resolve() }, { run: () => undefined }],
    () => false,
    progress => updates.push(progress),
  );
  expect(finished).toBe(true);
  expect(updates).toEqual([1 / 3, 2 / 3, 1]);
});

test('progress follows the share of a step and not its count', async () => {
  const updates = [];
  await runBuildSteps(
    [
      { run: () => undefined, share: 900 },
      { run: () => undefined, share: 100 },
    ],
    () => false,
    progress => updates.push(progress),
  );
  // A counter would report half of the build after the first step.
  expect(updates).toEqual([0.9, 1]);
});

test('a step without a share counts as one unit', async () => {
  const updates = [];
  await runBuildSteps(
    [{ run: () => undefined, share: 3 }, { run: () => undefined }],
    () => false,
    progress => updates.push(progress),
  );
  expect(updates).toEqual([0.75, 1]);
});

test('onStep does not fire when teardown happens during a step', async () => {
  let disposed = false;
  const updates = [];
  const finished = await runBuildSteps(
    [
      { run: () => undefined },
      {
        run: async () => {
          await Promise.resolve();
          disposed = true;
        },
      },
      { run: () => undefined },
    ],
    () => disposed,
    progress => updates.push(progress),
  );
  expect(finished).toBe(false);
  expect(updates).toEqual([1 / 3]);
});
