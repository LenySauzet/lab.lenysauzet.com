import { specimen } from '@lab/specimen/scene';
import { SphereGeometry } from 'three/webgpu';

export default specimen(() => new SphereGeometry(1, 96, 64), { light: true });
