import type { Interaction } from '../../../content/i18n';

/** The figures a reader has opened along the route, each counted once. */
export class Discoveries {
  private readonly found = new Set<Interaction>();

  /** Records one figure and returns the new total. */
  add(id: Interaction): number {
    this.found.add(id);
    return this.found.size;
  }
}
