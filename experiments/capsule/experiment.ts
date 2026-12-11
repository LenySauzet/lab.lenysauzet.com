import { specimen } from '@lab/specimen/scene';
import { CapsuleGeometry } from 'three/webgpu';

export default specimen(() => new CapsuleGeometry(0.55, 1.1, 16, 48));
