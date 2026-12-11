import { specimen } from '@lab/specimen/scene';
import { TetrahedronGeometry } from 'three/webgpu';

export default specimen(() => new TetrahedronGeometry(1.1), { pose: [0.2, 0.3] });
