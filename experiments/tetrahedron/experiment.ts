import { specimen } from '@lab/specimen/scene';
import { TetrahedronGeometry } from 'three/webgpu';

export default specimen(() => new TetrahedronGeometry(1.1));
