import type { CanvasMappingOutput } from '@/types';
import { CANVAS_MAPPING, CANVAS_MODULE_GUIDANCE, CANVAS_MODULE_IDS, CANVAS_MODULE_LABELS, CONTRACT_VERSIONS, INDICATOR_IDS } from '@/types';

export function mapCanvas(): CanvasMappingOutput {
  return {
    canvasVersion: CONTRACT_VERSIONS.canvas,
    guidanceVersion: '1.0.0',
    modules: CANVAS_MODULE_IDS.map((id) => ({
      id,
      label: CANVAS_MODULE_LABELS[id],
      definition: CANVAS_MODULE_GUIDANCE[id].definition,
      observableSignals: [...CANVAS_MODULE_GUIDANCE[id].observableSignals],
      indicatorIds: INDICATOR_IDS.filter((indicatorId) => CANVAS_MAPPING[indicatorId].includes(id)),
    })),
  };
}
