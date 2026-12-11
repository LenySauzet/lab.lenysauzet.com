import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { ExtrudeGeometry } from 'three/webgpu';

export function extrude(path: string, depth: number) {
  const { paths } = new SVGLoader().parse(
    `<svg xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="${path}"/></svg>`,
  );
  const geometry = new ExtrudeGeometry(
    paths.flatMap((shapePath) => shapePath.toShapes()),
    { depth, curveSegments: 24, bevelEnabled: true, bevelThickness: depth / 8, bevelSize: depth / 14, bevelSegments: 4 },
  );
  geometry.center();
  geometry.rotateX(Math.PI);
  return geometry;
}
