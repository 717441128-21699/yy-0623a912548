export type AngleType = 'front' | 'left' | 'right' | 'local' | 'unknown'

export type AuthStatus = 'authorized' | 'unauthorized' | 'restricted'

export type MaskStyle = 'mosaic' | 'blur' | 'solid'

export type SensitiveType = 'eye' | 'tattoo' | 'background' | 'other'

export type CompareLayout = 'side-by-side' | 'top-bottom' | 'overlay'

export type MissingType = 'no-post-op' | 'no-front' | 'no-local' | 'no-pre-op'

export type Priority = 'high' | 'medium' | 'low'

export interface SensitiveRegion {
  id: string
  type: SensitiveType
  x: number
  y: number
  width: number
  height: number
  maskStyle: MaskStyle
}

export interface ImageItem {
  id: string
  name: string
  dataUrl: string
  thumbnailUrl: string
  exifDate?: string
  exifDevice?: string
  fileSize: number
  width: number
  height: number
  angle: AngleType
  blurScore: number
  groupId?: string
  clientId?: string
  projectName?: string
  doctorName?: string
  isPreOp?: boolean
  sensitiveRegions: SensitiveRegion[]
  authStatus: AuthStatus
  isPending: boolean
  pendingReason?: string
}

export interface FaceCluster {
  id: string
  representativeImageId: string
  imageIds: string[]
  confidence: number
  crossDayHint?: boolean
  crossDaySpan?: number
}

export interface TimeCluster {
  date: string
  label: string
  imageIds: string[]
}

export interface ClientGroup {
  id: string
  clientName: string
  projectName: string
  doctorName: string
  dateRange: [string, string]
  preOpImages: string[]
  postOpImages: string[]
  pendingImages: string[]
}

export interface ComparePair {
  id: string
  preOpImageId: string
  postOpImageId: string
  layout: CompareLayout
  angle: AngleType
}

export interface MissingItem {
  id: string
  clientId: string
  clientName: string
  projectName: string
  missingType: MissingType
  priority: Priority
  note: string
}

export interface DuplicatePair {
  id: string
  imageId1: string
  imageId2: string
  similarity: number
}

export type StepKey = 'import' | 'group' | 'verify' | 'compare' | 'sensitive' | 'export'

export interface StepInfo {
  key: StepKey
  label: string
  path: string
  icon: string
  description: string
}
