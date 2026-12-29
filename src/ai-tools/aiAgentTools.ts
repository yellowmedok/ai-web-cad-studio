import type { ProjectRepository } from '../repo-store/projectStore';

export interface AIToolDefinition {
  name: string;
  description: string;
  destructive?: boolean;
  parameters: Record<string, string>;
}

export const AI_TOOL_SCHEMAS: AIToolDefinition[] = [
  {
    name: 'create_part',
    description: 'створює нову параметричну деталь у parts/',
    parameters: { name: 'string', sketchType: 'rect|rounded_rect|circle|polygon', sizeMm: 'number', depthMm: 'number' },
  },
  {
    name: 'add_instance',
    description: 'додає деталь або library/*.step у активну збірку',
    parameters: { refType: 'part|library', refId: 'string', x: 'number', y: 'number', z: 'number' },
  },
  {
    name: 'move_object',
    description: 'переміщує вибраний інстанс по осях X, Y, Z у мм',
    parameters: { instanceId: 'string', dx: 'number', dy: 'number', dz: 'number' },
  },
  {
    name: 'delete_instance',
    description: 'видаляє інстанс зі збірки (вимагає підтвердження)',
    destructive: true,
    parameters: { instanceId: 'string' },
  },
  {
    name: 'save_revision',
    description: 'фіксує нову версію проєкту у сховищі ревізій',
    parameters: { message: 'string' },
  },
];

export function buildCompactContext(repo: ProjectRepository, collisionsCount: number) {
  return {
    project: repo.manifest.name,
    printer: repo.manifest.printer,
    material: repo.manifest.material,
    toleranceMm: repo.manifest.defaultToleranceMm,
    parts: repo.parts.map((p) => ({ id: p.id, path: p.path, name: p.name })),
    library: repo.library.map((l) => ({ id: l.id, path: l.path, dims: l.dimensions })),
    assemblies: repo.assemblies.map((a) => ({ id: a.id, instances: a.instances.length })),
    collisionsCount,
  };
}
