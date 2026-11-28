/** Where one world is in its build and run lifecycle. */
export type WorldPhaseName = 'idle' | 'loading' | 'live' | 'stopped';

/**
 * The lifecycle of one world as states instead of flags. A world is built, then
 * runs, then stops for good: there is no "ready and disposed" pair to keep in
 * step, and a build that finishes late cannot revive a stopped world.
 */
export class WorldPhase {
  private state: WorldPhaseName = 'idle';

  get name(): WorldPhaseName {
    return this.state;
  }

  /** True once the build finished and the world runs. */
  get live(): boolean {
    return this.state === 'live';
  }

  /** True after `stop`, whatever the earlier state was. */
  get stopped(): boolean {
    return this.state === 'stopped';
  }

  /** Moves idle to loading. False when the world has already begun. */
  begin(): boolean {
    if (this.state !== 'idle') return false;
    this.state = 'loading';
    return true;
  }

  /** Moves loading to live. A stopped world stays stopped. */
  markLive(): boolean {
    if (this.state !== 'loading') return false;
    this.state = 'live';
    return true;
  }

  /** Stops the world for good. False when it was already stopped. */
  stop(): boolean {
    if (this.state === 'stopped') return false;
    this.state = 'stopped';
    return true;
  }
}
