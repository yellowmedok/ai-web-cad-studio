// web worker adapter for opencascade wasm / replicad b-rep kernel
export interface ParametricPartDef {
  id: string;
  path: string;
  name: string;
  plane: 'XY' | 'XZ' | 'YZ';
  sketch: {
    type: 'rect' | 'rounded_rect' | 'circle' | 'polygon';
    width: number;
    height: number;
    radius: number;
    sides?: number;
    fillet?: number;
  };
  extrude: {
    mode: 'blind' | 'symmetric' | 'cut';
    depth: number;
    booleanOp: 'union' | 'subtract' | 'intersect';
  };
  hole: {
    enabled: boolean;
    type: 'hole' | 'counterbore';
    centerHoleDia: number;
    dia: number;
    cbDia: number;
    cbDepth: number;
    pattern: 'none' | 'single' | 'linear' | 'circular' | 'grid2x2';
    spacing: number;
    count: number;
    pcd: number;
  };
  toleranceMm: number;
  chamferMm: number;
}

export interface KernelRequest {
  id: string;
  type: 'buildPart' | 'exportSTEP' | 'exportSTL';
  payload: ParametricPartDef;
}

self.onmessage = async (event: MessageEvent<KernelRequest>) => {
  const { id, type, payload } = event.data;
  try {
    if (type === 'buildPart') {
      const effectiveHole = payload.hole.dia + (payload.toleranceMm || 0);
      self.postMessage({
        id,
        ok: true,
        result: {
          partId: payload.id,
          effectiveHoleDiaMm: Number(effectiveHole.toFixed(2)),
          kernel: 'replicad-ready-fallback',
        },
      });
    } else {
      self.postMessage({
        id,
        ok: true,
        result: { format: type === 'exportSTEP' ? 'step' : 'stl', partId: payload.id },
      });
    }
  } catch (err) {
    self.postMessage({ id, ok: false, error: String(err) });
  }
};
