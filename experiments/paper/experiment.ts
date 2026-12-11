import { specimen } from '@lab/specimen/scene';
import { paleStage } from '@lab/specimen/stage';
import { IcosahedronGeometry } from 'three/webgpu';

export default specimen(() => new IcosahedronGeometry(1), { stage: paleStage });
