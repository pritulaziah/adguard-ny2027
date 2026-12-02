import * as THREE from 'three';
import { CSS3DSprite } from 'three/addons/renderers/CSS3DRenderer.js';
import { get } from 'svelte/store';
import { language, translations, type Interaction } from '../../content/i18n';
import { objectFact, type FactPosition } from '../../content/object-fact';

/**
 * The mark of every interactive figure, drawn to the Base Components Library
 * rule: a 24 grid, a 1.5 stroke, and round caps and joins. The library icon
 * `Icon / Status / Question` has its own ring, and the dashed badge is the ring
 * of the mark, so the mark keeps only the question glyph. A four-pointed star
 * read as the Gemini logo, so no mark draws one.
 */
const QUESTION_MARK =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' +
  '<path d="M9.4 9.4C9.4 7 10.8 5.4 12.6 5.4C14.4 5.4 15.8 6.7 15.8 8.5C15.8 10.1 14.8 11 13.4 11.9C12.2 12.7 11.9 13.4 11.9 14.6"/>' +
  '<path d="M11.9 18.2v.1"/>' +
  '</svg>';

interface Spark {
  key: Interaction;
  object: CSS3DSprite;
  button: HTMLButtonElement;
  anchor: THREE.Object3D;
  /** World position of the mark; its x also decides when the mark hides. */
  position: THREE.Vector3;
  expanded: boolean;
}

/** The narrowest band: a mark never hides closer than this to the camera. */
export const SPARK_SPAN = 5.6;
/** World units a mark may sit past the edge of the view before it hides. */
const SPARK_EDGE = 1;

/**
 * The half width of the view at `depth`, plus one unit past the edge, never
 * below `SPARK_SPAN`. The CSS3D renderer culls nothing, so this band is the
 * only rule that hides a mark; it follows the real frame, because a fixed
 * number leaves a mark hidden inside a wide frame or alive outside a narrow one.
 */
export function sparkSpan(depth: number, halfViewTan: number, aspect: number): number {
  return Math.max(SPARK_SPAN, Math.max(depth, 0.1) * halfViewTan * aspect + SPARK_EDGE);
}

/**
 * The world point of a spark: the top of the paper that the anchor holds, plus
 * `lift`. A mascot anchors on a mesh and an animal part on a group, so the
 * bounds cover the whole subtree of either.
 */
export function sparkPoint(anchor: THREE.Object3D, lift: number): THREE.Vector3 {
  anchor.updateWorldMatrix(true, false);
  const box = new THREE.Box3().setFromObject(anchor);
  const point = box.getCenter(new THREE.Vector3());
  point.y = box.max.y + lift;
  return point;
}

/** The glowing marks above the interactive figures, and the note they open. */
export class SparkLayer {
  private sparks: Spark[] = [];
  private fact: FactPosition | null = null;
  private projection = new THREE.Vector3();
  private labels = translations[get(language)].interactions;
  private unsubscribeLanguage: () => void;
  private unsubscribeFact: () => void;
  private viewWidth = 0;
  private viewHeight = 0;
  /** Tangent of the half view angle of the frame; `resize` keeps it current. */
  private halfViewTan = 0;
  /** World units to CSS pixels for one unit of depth in portrait view. */
  private portraitPixels = 0;

  constructor(
    private readonly cssScene: THREE.Scene,
    private readonly camera: THREE.PerspectiveCamera,
  ) {
    // A language switch is the only thing that rewrites a mark label, so it
    // happens here; the frame loop then never reads the rendered button.
    this.unsubscribeLanguage = language.subscribe(value => {
      this.labels = translations[value].interactions;
      this.applyLabels();
    });
    this.unsubscribeFact = objectFact.subscribe(value => {
      this.fact = value;
    });
  }

  /** Caches the viewport size, so the frame loop reads no layout. */
  resize(width: number, height: number): void {
    this.viewWidth = width;
    this.viewHeight = height;
    this.halfViewTan = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    this.portraitPixels = (2 * this.halfViewTan) / height;
  }

  create(anchors: Iterable<[Interaction, THREE.Object3D]>, onActivate: (key: Interaction) => void): void {
    for (const [key, anchor] of anchors) {
      // The anchor carries its own lift, so the spark layer never reads the
      // part list of the build.
      const lift: unknown = anchor.userData.sparkLift;
      this.spark(anchor, key, () => onActivate(key), typeof lift === 'number' ? lift : undefined);
    }
  }

  private spark(anchor: THREE.Object3D, key: Interaction, onclick: () => void, lift = 0.16): void {
    const label = this.labels[key].label;
    const button = document.createElement('button');
    button.className = 'object-spark';
    button.dataset.interaction = key;
    button.type = 'button';
    button.title = label;
    button.setAttribute('aria-label', label);
    button.setAttribute('aria-controls', 'object-fact');
    button.setAttribute('aria-expanded', 'false');
    button.innerHTML = QUESTION_MARK;
    button.addEventListener('click', event => {
      event.stopPropagation();
      onclick();
    });
    const sprite = new CSS3DSprite(button);
    sprite.scale.setScalar(0.0075);
    const world = sparkPoint(anchor, lift);
    sprite.position.copy(world);
    this.cssScene.add(sprite);
    this.sparks.push({ key, object: sprite, button, anchor, position: world, expanded: false });
  }

  /** Rewrites every mark label from the current language. */
  private applyLabels(): void {
    for (const spark of this.sparks) {
      const label = this.labels[spark.key].label;
      spark.button.title = label;
      spark.button.setAttribute('aria-label', label);
    }
  }

  toggle(key: Interaction): void {
    if (this.fact?.key === key) {
      objectFact.set(null);
      return;
    }
    const spark = this.sparks.find(item => item.key === key);
    if (spark) this.positionFact(spark);
  }

  /** Closes the open figure note, if one is open. */
  closeFact(): void {
    if (this.fact) objectFact.set(null);
  }

  private positionFact(spark: Spark): boolean {
    const point = this.projection.copy(spark.position).project(this.camera);
    const width = this.viewWidth;
    const height = this.viewHeight;
    const next = { key: spark.key, x: ((point.x + 1) * width) / 2, y: ((1 - point.y) * height) / 2, width, height };
    const previous = this.fact;
    if (
      !previous ||
      previous.key !== next.key ||
      Math.abs(previous.x - next.x) > 0.75 ||
      Math.abs(previous.y - next.y) > 0.75 ||
      previous.width !== width ||
      previous.height !== height
    ) {
      objectFact.set(next);
      return true;
    }
    return false;
  }

  /** Returns true when a spark or the note changed, so the CSS layer needs a new frame. */
  update(distance: number, portrait: boolean): boolean {
    let changed = false;
    // Every spark of this frame reads the same inverse view matrix.
    const view = this.camera.matrixWorldInverse.elements;
    for (const spark of this.sparks) {
      const point = spark.position;
      const depth = -(view[2] * point.x + view[6] * point.y + view[10] * point.z + view[14]);
      // The mark keeps its anchor while the paper character moves underneath it,
      // so only the scale and the visibility need a look each frame.
      if (portrait) {
        spark.object.scale.setScalar((Math.max(depth, 0.1) * this.portraitPixels * 44) / 42);
      } else if (spark.object.scale.x !== 0.0075) {
        spark.object.scale.setScalar(0.0075);
        changed = true;
      }
      // The marks stay visible while the vehicle moves; only distance hides
      // them, at the edge of the frame at the mark's own depth.
      const visible = Math.abs(point.x - distance) < sparkSpan(depth, this.halfViewTan, this.camera.aspect);
      if (spark.object.visible !== visible) {
        spark.object.visible = visible;
        spark.button.inert = !visible;
        changed = true;
      }
      const factOpen = this.fact?.key === spark.key;
      if (factOpen !== spark.expanded) {
        spark.expanded = factOpen;
        spark.button.setAttribute('aria-expanded', String(factOpen));
        changed = true;
      }
      if (factOpen) {
        if (visible) {
          if (this.positionFact(spark)) changed = true;
        } else {
          objectFact.set(null);
          changed = true;
        }
      }
    }
    return changed;
  }

  destroy(): void {
    for (const spark of this.sparks) this.cssScene.remove(spark.object);
    this.sparks = [];
    this.unsubscribeLanguage();
    this.unsubscribeFact();
  }
}
