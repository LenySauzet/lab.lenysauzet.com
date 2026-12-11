import { specimen } from '@lab/specimen/scene';
import { ConeGeometry } from 'three/webgpu';

export default specimen(() => new ConeGeometry(0.85, 1.7, 96));
