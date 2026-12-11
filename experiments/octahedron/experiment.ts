import { specimen } from '@lab/specimen/scene';
import { OctahedronGeometry } from 'three/webgpu';

export default specimen(() => new OctahedronGeometry(1));
