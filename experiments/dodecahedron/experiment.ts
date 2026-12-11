import { specimen } from '@lab/specimen/scene';
import { DodecahedronGeometry } from 'three/webgpu';

export default specimen(() => new DodecahedronGeometry(1));
