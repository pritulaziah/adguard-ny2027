import type * as THREE from 'three';
import type { Interaction } from '../../content/i18n';

/**
 * The interaction key of each figure and its anchor. It iterates key and
 * anchor together, so a reader of the anchors needs no other field of the
 * build and the frame layer does not know the shape of the scenery.
 */
export class InteractionAnchors implements Iterable<[Interaction, THREE.Object3D]> {
  private readonly anchors = new Map<Interaction, THREE.Object3D>();

  /** Adds the first anchor of a key. A later part of the same figure does not replace it. */
  add(key: Interaction, anchor: THREE.Object3D): void {
    if (this.anchors.has(key)) return;
    anchor.name = key;
    this.anchors.set(key, anchor);
  }

  get(key: Interaction): THREE.Object3D | undefined {
    return this.anchors.get(key);
  }

  keys(): IterableIterator<Interaction> {
    return this.anchors.keys();
  }

  get size(): number {
    return this.anchors.size;
  }

  [Symbol.iterator](): IterableIterator<[Interaction, THREE.Object3D]> {
    return this.anchors.entries();
  }
}
