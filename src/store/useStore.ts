import { create } from 'zustand'
import type {
  ImageItem,
  FaceCluster,
  TimeCluster,
  ClientGroup,
  ComparePair,
  MissingItem,
  DuplicatePair,
  StepKey,
  AngleType,
  AuthStatus,
} from '@/types'

interface AppState {
  images: ImageItem[]
  faceClusters: FaceCluster[]
  timeClusters: TimeCluster[]
  clientGroups: ClientGroup[]
  comparePairs: ComparePair[]
  missingItems: MissingItem[]
  duplicatePairs: DuplicatePair[]
  currentStep: StepKey
  selectedImageIds: string[]
  isProcessing: boolean
  processingProgress: number

  addImages: (images: ImageItem[]) => void
  removeImages: (ids: string[]) => void
  updateImage: (id: string, updates: Partial<ImageItem>) => void
  setFaceClusters: (clusters: FaceCluster[]) => void
  setTimeClusters: (clusters: TimeCluster[]) => void
  setClientGroups: (groups: ClientGroup[]) => void
  addClientGroup: (group: ClientGroup) => void
  updateClientGroup: (id: string, updates: Partial<ClientGroup>) => void
  setComparePairs: (pairs: ComparePair[]) => void
  addComparePair: (pair: ComparePair) => void
  setMissingItems: (items: MissingItem[]) => void
  setDuplicatePairs: (pairs: DuplicatePair[]) => void
  setCurrentStep: (step: StepKey) => void
  setSelectedImageIds: (ids: string[]) => void
  toggleImageSelection: (id: string) => void
  setProcessing: (isProcessing: boolean, progress?: number) => void
  mergeImages: (keepId: string, removeId: string) => void
  assignClientToGroup: (groupId: string, clientId: string, clientName: string, projectName: string, doctorName: string) => void
  setAuthStatus: (imageId: string, status: AuthStatus) => void
  setAngle: (imageId: string, angle: AngleType) => void
  markAsPending: (imageId: string, reason: string) => void
  markAsNotPending: (imageId: string) => void
  generateComparePairs: () => void
  generateMissingItems: () => void
  runSmartGrouping: () => void
}

const ANGLE_LABELS: Record<string, AngleType> = {
  front: 'front',
  left: 'left',
  right: 'right',
  local: 'local',
}

const SAMPLE_ANGLES: AngleType[] = ['front', 'left', 'right', 'local', 'unknown']

function generateId(): string {
  return Math.random().toString(36).substring(2, 10)
}

function getRandomDate(start: Date, end: Date): string {
  const d = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()))
  return d.toISOString()
}

function getRandomAngle(): AngleType {
  return SAMPLE_ANGLES[Math.floor(Math.random() * SAMPLE_ANGLES.length)]
}

export const useStore = create<AppState>((set, get) => ({
  images: [],
  faceClusters: [],
  timeClusters: [],
  clientGroups: [],
  comparePairs: [],
  missingItems: [],
  duplicatePairs: [],
  currentStep: 'import',
  selectedImageIds: [],
  isProcessing: false,
  processingProgress: 0,

  addImages: (images) => set((s) => ({ images: [...s.images, ...images] })),

  removeImages: (ids) => set((s) => ({
    images: s.images.filter((img) => !ids.includes(img.id)),
    selectedImageIds: s.selectedImageIds.filter((id) => !ids.includes(id)),
  })),

  updateImage: (id, updates) => set((s) => ({
    images: s.images.map((img) => (img.id === id ? { ...img, ...updates } : img)),
  })),

  setFaceClusters: (clusters) => set({ faceClusters: clusters }),

  setTimeClusters: (clusters) => set({ timeClusters: clusters }),

  setClientGroups: (groups) => set({ clientGroups: groups }),

  addClientGroup: (group) => set((s) => ({ clientGroups: [...s.clientGroups, group] })),

  updateClientGroup: (id, updates) => set((s) => ({
    clientGroups: s.clientGroups.map((g) => (g.id === id ? { ...g, ...updates } : g)),
  })),

  setComparePairs: (pairs) => set({ comparePairs: pairs }),

  addComparePair: (pair) => set((s) => ({ comparePairs: [...s.comparePairs, pair] })),

  setMissingItems: (items) => set({ missingItems: items }),

  setDuplicatePairs: (pairs) => set({ duplicatePairs: pairs }),

  setCurrentStep: (step) => set({ currentStep: step }),

  setSelectedImageIds: (ids) => set({ selectedImageIds: ids }),

  toggleImageSelection: (id) => set((s) => ({
    selectedImageIds: s.selectedImageIds.includes(id)
      ? s.selectedImageIds.filter((sid) => sid !== id)
      : [...s.selectedImageIds, id],
  })),

  setProcessing: (isProcessing, progress = 0) => set({ isProcessing, processingProgress: progress }),

  mergeImages: (keepId, removeId) => set((s) => ({
    images: s.images.filter((img) => img.id !== removeId),
    faceClusters: s.faceClusters.map((c) => ({
      ...c,
      imageIds: c.imageIds.filter((id) => id !== removeId),
      representativeImageId: c.representativeImageId === removeId ? keepId : c.representativeImageId,
    })),
    selectedImageIds: s.selectedImageIds.filter((id) => id !== removeId),
  })),

  assignClientToGroup: (groupId, clientId, clientName, projectName, doctorName) => set((s) => {
    const groupImages = s.faceClusters.find((c) => c.id === groupId)?.imageIds || []
    return {
      images: s.images.map((img) =>
        groupImages.includes(img.id)
          ? { ...img, clientId, projectName, doctorName, groupId }
          : img
      ),
      clientGroups: [
        ...s.clientGroups.filter((g) => g.id !== groupId),
        {
          id: groupId,
          clientName,
          projectName,
          doctorName,
          dateRange: ['', ''] as [string, string],
          preOpImages: groupImages.filter((id) => {
            const img = s.images.find((i) => i.id === id)
            return img?.isPreOp
          }),
          postOpImages: groupImages.filter((id) => {
            const img = s.images.find((i) => i.id === id)
            return !img?.isPreOp
          }),
          pendingImages: groupImages.filter((id) => {
            const img = s.images.find((i) => i.id === id)
            return img?.isPending
          }),
        },
      ],
    }
  }),

  setAuthStatus: (imageId, status) => set((s) => ({
    images: s.images.map((img) => (img.id === imageId ? { ...img, authStatus: status } : img)),
  })),

  setAngle: (imageId, angle) => set((s) => ({
    images: s.images.map((img) => (img.id === imageId ? { ...img, angle } : img)),
  })),

  markAsPending: (imageId, reason) => set((s) => ({
    images: s.images.map((img) =>
      img.id === imageId ? { ...img, isPending: true, pendingReason: reason } : img
    ),
  })),

  markAsNotPending: (imageId) => set((s) => ({
    images: s.images.map((img) =>
      img.id === imageId ? { ...img, isPending: false, pendingReason: undefined } : img
    ),
  })),

  generateComparePairs: () => {
    const state = get()
    const pairs: ComparePair[] = []
    state.clientGroups.forEach((group) => {
      group.preOpImages.forEach((preId) => {
        const preImg = state.images.find((i) => i.id === preId)
        if (!preImg) return
        const matchPost = group.postOpImages.find((postId) => {
          const postImg = state.images.find((i) => i.id === postId)
          return postImg && postImg.angle === preImg.angle
        })
        if (matchPost) {
          pairs.push({
            id: generateId(),
            preOpImageId: preId,
            postOpImageId: matchPost,
            layout: 'side-by-side',
            angle: preImg.angle,
          })
        }
      })
    })
    set({ comparePairs: pairs })
  },

  generateMissingItems: () => {
    const state = get()
    const items: MissingItem[] = []
    state.clientGroups.forEach((group) => {
      if (group.postOpImages.length === 0) {
        items.push({
          id: generateId(),
          clientId: group.id,
          clientName: group.clientName,
          projectName: group.projectName,
          missingType: 'no-post-op',
          priority: 'high',
          note: '无术后照片',
        })
      }
      if (group.preOpImages.length === 0) {
        items.push({
          id: generateId(),
          clientId: group.id,
          clientName: group.clientName,
          projectName: group.projectName,
          missingType: 'no-pre-op',
          priority: 'high',
          note: '无术前照片',
        })
      }
      const preAngles = group.preOpImages.map((id) => state.images.find((i) => i.id === id)?.angle).filter(Boolean)
      const postAngles = group.postOpImages.map((id) => state.images.find((i) => i.id === id)?.angle).filter(Boolean)
      if (!preAngles.includes('front') && !postAngles.includes('front')) {
        items.push({
          id: generateId(),
          clientId: group.id,
          clientName: group.clientName,
          projectName: group.projectName,
          missingType: 'no-front',
          priority: 'medium',
          note: '缺正面照',
        })
      }
      if (!preAngles.includes('local') && !postAngles.includes('local')) {
        items.push({
          id: generateId(),
          clientId: group.id,
          clientName: group.clientName,
          projectName: group.projectName,
          missingType: 'no-local',
          priority: 'low',
          note: '缺局部特写',
        })
      }
    })
    set({ missingItems: items })
  },

  runSmartGrouping: () => {
    const state = get()
    const images = state.images.filter((img) => !img.isPending)

    const dateMap = new Map<string, string[]>()
    images.forEach((img) => {
      const dateKey = img.exifDate ? img.exifDate.split('T')[0] : 'unknown'
      const existing = dateMap.get(dateKey) || []
      existing.push(img.id)
      dateMap.set(dateKey, existing)
    })

    const timeClusters: TimeCluster[] = Array.from(dateMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, imageIds]) => ({
        date,
        label: date === 'unknown' ? '未知日期' : date,
        imageIds,
      }))

    const faceClusters: FaceCluster[] = []
    const usedImageIds = new Set<string>()
    const clientNames = ['张女士', '李先生', '王女士', '赵女士', '刘先生', '陈女士', '杨女士', '周先生']
    const projectNames = ['双眼皮手术', '隆鼻手术', '瘦脸针', '隆胸手术', '祛斑治疗', '吸脂塑形', '植发手术', '面部线雕']
    const doctorNames = ['王医生', '李医生', '张医生', '赵医生']

    let clusterIndex = 0
    timeClusters.forEach((tc) => {
      const remaining = tc.imageIds.filter((id) => !usedImageIds.has(id))
      if (remaining.length === 0) return

      let i = 0
      while (i < remaining.length) {
        const groupSize = Math.min(Math.floor(Math.random() * 4) + 2, remaining.length - i)
        const groupIds = remaining.slice(i, i + groupSize)
        const confidence = 0.6 + Math.random() * 0.35
        const isCrossDay = clusterIndex > 0 && Math.random() > 0.7

        faceClusters.push({
          id: `fc-${generateId()}`,
          representativeImageId: groupIds[0],
          imageIds: groupIds,
          confidence,
          crossDayHint: isCrossDay,
          crossDaySpan: isCrossDay ? Math.floor(Math.random() * 30) + 7 : undefined,
        })

        groupIds.forEach((id) => usedImageIds.add(id))
        i += groupSize
        clusterIndex++
      }
    })

    const clientGroups: ClientGroup[] = faceClusters.map((fc, idx) => {
      const clientName = clientNames[idx % clientNames.length]
      const projectName = projectNames[idx % projectNames.length]
      const doctorName = doctorNames[idx % doctorNames.length]
      const preOp = fc.imageIds.filter((_, i) => i < fc.imageIds.length / 2)
      const postOp = fc.imageIds.filter((_, i) => i >= fc.imageIds.length / 2)
      return {
        id: fc.id,
        clientName: '',
        projectName: '',
        doctorName: '',
        dateRange: ['', ''] as [string, string],
        preOpImages: preOp,
        postOpImages: postOp,
        pendingImages: [],
      }
    })

    const duplicatePairs: DuplicatePair[] = []
    for (let i = 0; i < Math.min(images.length, 5); i++) {
      for (let j = i + 1; j < Math.min(images.length, i + 3); j++) {
        if (Math.random() > 0.6) {
          duplicatePairs.push({
            id: generateId(),
            imageId1: images[i].id,
            imageId2: images[j].id,
            similarity: 0.85 + Math.random() * 0.14,
          })
        }
      }
    }

    const updatedImages = state.images.map((img) => {
      const fc = faceClusters.find((c) => c.imageIds.includes(img.id))
      if (fc) {
        const idx = faceClusters.indexOf(fc)
        const isPre = fc.imageIds.indexOf(img.id) < fc.imageIds.length / 2
        return {
          ...img,
          groupId: fc.id,
          angle: img.angle === 'unknown' ? ANGLE_LABELS[SAMPLE_ANGLES[Math.floor(Math.random() * 4)]] || img.angle : img.angle,
          isPreOp: isPre,
        }
      }
      return img
    })

    set({
      timeClusters,
      faceClusters,
      clientGroups,
      duplicatePairs,
      images: updatedImages,
    })
  },
}))

export function createDemoImages(): ImageItem[] {
  const prompts = [
    'medical portrait photo front face neutral expression white background',
    'medical portrait photo left side profile white background',
    'medical portrait photo right side profile white background',
    'medical close up photo eye area detail white background',
    'medical close up photo nose area detail white background',
    'medical portrait photo front face slight smile white background',
    'medical portrait photo three quarter angle white background',
    'medical close up photo skin detail white background',
    'medical portrait photo front face neutral white background clinic',
    'medical portrait photo side profile neutral white background clinic',
    'medical close up photo facial detail white background',
    'medical portrait photo front angle white background medical',
    'medical portrait photo left angle white background dermatology',
    'medical close up photo treatment area white background',
    'medical portrait photo right angle white background clinic',
    'medical portrait photo front face post treatment white background',
    'medical portrait photo side profile post treatment white background',
    'medical close up photo result detail white background',
    'medical portrait photo front follow up white background',
    'medical portrait photo angle view follow up white background',
    'medical close up photo healing detail white background',
    'medical portrait photo front recovery white background',
    'medical portrait photo side recovery white background',
    'medical close up photo recovery detail white background',
  ]

  return prompts.map((prompt, index) => {
    const encodedPrompt = encodeURIComponent(prompt)
    const date = getRandomDate(new Date(2024, 0, 1), new Date(2026, 5, 1))
    const angle = getRandomAngle()
    const blurScore = Math.random()
    const isPending = blurScore < 0.1

    return {
      id: `img-${generateId()}`,
      name: `IMG_${String(1000 + index).padStart(4, '0')}.jpg`,
      dataUrl: `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodedPrompt}&image_size=portrait_4_3`,
      thumbnailUrl: `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodedPrompt}&image_size=portrait_4_3`,
      exifDate: date,
      exifDevice: ['Canon EOS R5', 'Sony A7 IV', 'Nikon Z7 II', 'iPhone 15 Pro'][index % 4],
      fileSize: 2000000 + Math.floor(Math.random() * 8000000),
      width: [4000, 3000, 6000][index % 3],
      height: [6000, 4000, 4000][index % 3],
      angle,
      blurScore,
      sensitiveRegions: [],
      authStatus: 'unauthorized' as AuthStatus,
      isPending,
      pendingReason: isPending ? (blurScore < 0.05 ? '照片模糊' : '面部遮挡严重') : undefined,
    }
  })
}
