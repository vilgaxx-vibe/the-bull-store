import * as THREE from "three";

/** Процедурная геометрия эмблемы быка: голова, рога, уши, морда, глаза. Без внешних файлов. */

const BEVEL = { bevelEnabled: true, bevelSegments: 1, curveSegments: 6 } as const;

function shapeFrom(points: [number, number][]): THREE.Shape {
  const s = new THREE.Shape();
  points.forEach(([x, y], i) => (i === 0 ? s.moveTo(x, y) : s.lineTo(x, y)));
  s.closePath();
  return s;
}

export function headGeometry(): THREE.ExtrudeGeometry {
  const shape = shapeFrom([
    [-0.55, 0.95], [0, 0.82], [0.55, 0.95], [0.98, 0.55], [1.02, 0.12], [0.72, -0.55],
    [0.52, -1.05], [0.22, -1.28], [-0.22, -1.28], [-0.52, -1.05], [-0.72, -0.55], [-1.02, 0.12], [-0.98, 0.55],
  ]);
  const g = new THREE.ExtrudeGeometry(shape, { ...BEVEL, depth: 0.42, bevelThickness: 0.14, bevelSize: 0.1 });
  g.translate(0, 0, -0.21);
  g.computeVertexNormals();
  return g;
}

export function foreheadGeometry(): THREE.ExtrudeGeometry {
  const shape = shapeFrom([[0, 0.7], [0.32, 0.38], [0, -0.35], [-0.32, 0.38]]);
  const g = new THREE.ExtrudeGeometry(shape, { ...BEVEL, depth: 0.06, bevelThickness: 0.05, bevelSize: 0.04 });
  return g;
}

export function muzzleGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.5, -0.62);
  s.quadraticCurveTo(0, -0.5, 0.5, -0.62);
  s.lineTo(0.44, -1.08);
  s.quadraticCurveTo(0, -1.36, -0.44, -1.08);
  s.closePath();
  const nostril = (x: number) => {
    const h = new THREE.Path();
    h.absellipse(x, -0.9, 0.07, 0.11, 0, Math.PI * 2, false, x > 0 ? 0.35 : -0.35);
    return h;
  };
  s.holes.push(nostril(0.2), nostril(-0.2));
  const g = new THREE.ExtrudeGeometry(s, { ...BEVEL, depth: 0.12, bevelThickness: 0.06, bevelSize: 0.05 });
  return g;
}

export function hornGeometry(side: 1 | -1): THREE.ExtrudeGeometry {
  // Зеркалим контур, а не геометрию: scale(-1) разворачивает грани и они отсекаются.
  const x = (v: number) => v * side;
  const s = new THREE.Shape();
  s.moveTo(x(0.78), 0.42);
  s.quadraticCurveTo(x(1.95), 0.28, x(2.15), 1.62);
  s.lineTo(x(2.02), 1.66);
  s.quadraticCurveTo(x(1.62), 0.82, x(0.84), 0.9);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { ...BEVEL, curveSegments: 10, depth: 0.26, bevelThickness: 0.08, bevelSize: 0.06 });
  g.translate(0, 0, -0.13);
  g.computeVertexNormals();
  return g;
}

export function earGeometry(side: 1 | -1): THREE.ExtrudeGeometry {
  const shape = shapeFrom([[0.92 * side, 0.32], [1.55 * side, 0.18], [1.0 * side, -0.06]]);
  const g = new THREE.ExtrudeGeometry(shape, { ...BEVEL, depth: 0.14, bevelThickness: 0.04, bevelSize: 0.03 });
  g.translate(0, 0, -0.2);
  return g;
}

export function eyeGeometry(side: 1 | -1): THREE.ExtrudeGeometry {
  const shape = shapeFrom([[0.28 * side, 0.12], [0.62 * side, 0.22], [0.56 * side, 0.04], [0.32 * side, 0.0]]);
  const g = new THREE.ExtrudeGeometry(shape, { ...BEVEL, depth: 0.05, bevelThickness: 0.02, bevelSize: 0.015 });
  return g;
}
