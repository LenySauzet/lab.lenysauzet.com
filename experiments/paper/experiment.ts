import { specimen } from '@lab/specimen/scene';
import { IcosahedronGeometry } from 'three/webgpu';

export default specimen(() => new IcosahedronGeometry(1), { light: true });
