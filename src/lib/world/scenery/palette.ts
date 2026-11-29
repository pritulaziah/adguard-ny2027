import * as THREE from 'three';

export const colors = {
  cream: '#f4ead5',
  snow: '#eeeae0',
  wood: '#967665',
  ink: '#4d5551',
  green: '#759486',
  gold: '#e4c07c',
};

export function shapeFrom(draw: (shape: THREE.Shape) => void): THREE.Shape {
  const shape = new THREE.Shape();
  draw(shape);
  return shape;
}
