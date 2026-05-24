export type ModuleId =
  | 'dashboard'
  | 'cpu-scheduling'
  | 'bankers-algorithm'
  | 'page-replacement'
  | 'disk-scheduling'
  | 'memory-allocation'
  | 'saved-scenarios'
  | 'documentation'

export interface ModuleInfo {
  id: ModuleId
  name: string
  navLabel: string
  description: string
}
