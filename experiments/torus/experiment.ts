import { specimen } from '@lab/specimen/scene';
import { TorusGeometry } from 'three/webgpu';

export default specimen(() => new TorusGeometry(0.9, 0.34, 48, 128));
