import type { ParametricPartDef } from '../cad-kernel/cadWorker';

export interface LibraryComponent {
  id: string;
  path: string;
  name: string;
  units: 'mm' | 'in';
  dimensions: { x: number; y: number; z: number };
  entities: number;
}

export interface AssemblyInstance {
  id: string;
  refType: 'part' | 'library';
  refId: string;
  name: string;
  pos: { x: number; y: number; z: number };
  rot: { x: number; y: number; z: number };
  color: string;
  visible: boolean;
}

export interface ProjectRepository {
  manifest: {
    name: string;
    version: string;
    units: 'mm';
    printer: string;
    material: string;
    defaultToleranceMm: number;
    nozzleMm: number;
    updatedAt: string;
  };
  parts: ParametricPartDef[];
  library: LibraryComponent[];
  assemblies: { id: string; path: string; name: string; instances: AssemblyInstance[] }[];
}

export interface RevisionSnapshot {
  id: string;
  num: number;
  message: string;
  timestamp: string;
  snapshot: ProjectRepository;
}

export function createSnapshot(repo: ProjectRepository, message: string, prevCount: number): RevisionSnapshot {
  return {
    id: `rev_${Date.now()}`,
    num: prevCount + 1,
    message,
    timestamp: new Date().toISOString(),
    snapshot: JSON.parse(JSON.stringify(repo)),
  };
}
