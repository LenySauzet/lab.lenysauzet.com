import { specimen } from '@lab/specimen/scene';
import { CylinderGeometry } from 'three/webgpu';

export default specimen(() => new CylinderGeometry(0.62, 0.62, 2, 6));
