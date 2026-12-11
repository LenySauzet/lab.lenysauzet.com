import { specimen } from '@lab/specimen/scene';
import { paleStage } from '@lab/specimen/stage';
import { BoxGeometry } from 'three/webgpu';

export default specimen(() => new BoxGeometry(1.4, 1.4, 1.4), { stage: paleStage });
