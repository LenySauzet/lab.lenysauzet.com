import { specimen } from '@lab/specimen/scene';
import { BoxGeometry } from 'three/webgpu';

export default specimen(() => new BoxGeometry(1.4, 1.4, 1.4), { light: true });
