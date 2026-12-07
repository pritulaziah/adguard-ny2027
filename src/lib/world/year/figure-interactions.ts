import * as THREE from 'three';
import { copy, type Interaction } from '../../content/i18n';

interface FigureTarget {
  button: HTMLButtonElement;
  bounds: THREE.Box3;
  frame: string;
}

/**
 * Invisible figure controls. One press starts the gesture; a pointer that only
 * passes over the figure does nothing. Only keyboard focus draws an outline,
 * never a hint or a badge.
 */
export class FigureInteractions {
  private readonly targets: FigureTarget[] = [];
  private readonly point = new THREE.Vector3();
  private readonly projection = new THREE.Matrix4();
  private readonly view = new THREE.Matrix4();
  private width = 0;
  private height = 0;
  private dirty = true;
  private enabled = false;

  constructor(
    private readonly layer: HTMLDivElement,
    private readonly camera: THREE.PerspectiveCamera,
  ) {}

  create(
    anchors: Iterable<[Interaction, THREE.Object3D]>,
    root: THREE.Object3D,
    onActivate: (key: Interaction) => void,
  ): void {
    root.updateMatrixWorld(true);
    for (const [key, anchor] of anchors) {
      // The first animated part can be just a head. The control covers its whole figure.
      let figure = anchor;
      while (figure.parent && figure.parent !== root) figure = figure.parent;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'figure-target';
      button.dataset.figure = key;
      button.setAttribute('aria-label', copy.interactions[key].label);
      button.hidden = true;
      // One press starts the gesture. A pointer that only passes over the
      // figure must not start it: the animals stay calm until the reader acts.
      button.addEventListener('click', event => {
        event.stopPropagation();
        if (this.enabled) onActivate(key);
      });
      this.layer.append(button);
      this.targets.push({ button, bounds: new THREE.Box3().setFromObject(figure), frame: '' });
    }
  }

  resize(width: number, height: number): void {
    this.width = width;
    this.height = height;
    this.dirty = true;
  }

  /** Reprojects rest bounds only when the camera, viewport, or input state changes. */
  update(enabled: boolean): void {
    const camera = this.camera;
    const matrix = this.projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    if (!this.dirty && this.enabled === enabled && this.view.equals(matrix)) return;
    this.dirty = false;
    this.enabled = enabled;
    this.view.copy(matrix);
    for (const target of this.targets) {
      const { min, max } = target.bounds;
      let left = Infinity;
      let right = -Infinity;
      let top = Infinity;
      let bottom = -Infinity;
      let inFront = false;
      for (const x of [min.x, max.x]) {
        for (const y of [min.y, max.y]) {
          for (const z of [min.z, max.z]) {
            const point = this.point.set(x, y, z).applyMatrix4(matrix);
            inFront ||= point.z >= -1 && point.z <= 1;
            left = Math.min(left, point.x);
            right = Math.max(right, point.x);
            top = Math.min(top, -point.y);
            bottom = Math.max(bottom, -point.y);
          }
        }
      }
      const hidden = !enabled || !inFront || left > 1 || right < -1 || top > 1 || bottom < -1;
      if (target.button.hidden !== hidden) target.button.hidden = hidden;
      if (hidden) continue;
      const x = Math.round(((Math.max(-1, left) + 1) * this.width) / 2);
      const y = Math.round(((Math.max(-1, top) + 1) * this.height) / 2);
      const width = Math.max(44, Math.round(((Math.min(1, right) - Math.max(-1, left)) * this.width) / 2));
      const height = Math.max(44, Math.round(((Math.min(1, bottom) - Math.max(-1, top)) * this.height) / 2));
      const frame = `translate(${x}px, ${y}px);${width};${height}`;
      if (frame === target.frame) continue;
      target.frame = frame;
      target.button.style.transform = `translate(${x}px, ${y}px)`;
      target.button.style.width = `${width}px`;
      target.button.style.height = `${height}px`;
    }
  }

  destroy(): void {
    for (const target of this.targets) target.button.remove();
    this.targets.length = 0;
  }
}
