import { specimen } from '@lab/specimen/scene';
import { TorusKnotGeometry } from 'three/webgpu';

export default specimen(() => new TorusKnotGeometry(0.75, 0.24, 256, 32));
