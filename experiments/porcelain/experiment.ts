import { specimen } from '@lab/specimen/scene';
import { paleStage } from '@lab/specimen/stage';
import { SphereGeometry } from 'three/webgpu';

export default specimen(() => new SphereGeometry(1, 96, 64), { stage: paleStage });
