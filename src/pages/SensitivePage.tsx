import { useState, useRef, useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@/store/useStore'
import ThumbnailCard from '@/components/ThumbnailCard'
import { getAngleLabel, getAuthStatusLabel } from '@/utils/helpers'
import type { SensitiveRegion, MaskStyle, SensitiveType } from '@/types'
import {
  Eye,
  Palette,
  Image,
  HelpCircle,
  Grid3x3,
  Droplets,
  Square,
  Plus,
  Trash2,
  X,
  Save,
  ShieldCheck,
  ShieldAlert,
  ShieldOff,
  ArrowRight,
  FileText,
} from 'lucide-react'

const TYPE_OPTIONS: { value: SensitiveType; label: string; icon: React.ReactNode }[] = [
  { value: 'eye', label: '眼部', icon: <Eye size={14} /> },
  { value: 'tattoo', label: '纹身', icon: <Palette size={14} /> },
  { value: 'background', label: '背景', icon: <Image size={14} /> },
  { value: 'other', label: '其他', icon: <HelpCircle size={14} /> },
]

const MASK_OPTIONS: { value: MaskStyle; label: string; icon: React.ReactNode }[] = [
  { value: 'mosaic', label: '马赛克', icon: <Grid3x3 size={14} /> },
  { value: 'blur', label: '模糊', icon: <Droplets size={14} /> },
  { value: 'solid', label: '纯色', icon: <Square size={14} /> },
]

const TYPE_COLORS: Record<SensitiveType, string> = {
  eye: '#f59e0b',
  tattoo: '#8b5cf6',
  background: '#3b82f6',
  other: '#6b7280',
}

function generateId(): string {
  return Math.random().toString(36).substring(2, 10)
}

export default function SensitivePage() {
  const navigate = useNavigate()
  const images = useStore((s) => s.images)
  const setAuthStatus = useStore((s) => s.setAuthStatus)
  const updateImage = useStore((s) => s.updateImage)

  const [selectedImageId, setSelectedImageId] = useState<string | null>(null)
  const [selectedType, setSelectedType] = useState<SensitiveType>('eye')
  const [selectedMask, setSelectedMask] = useState<MaskStyle>('mosaic')
  const [isDrawing, setIsDrawing] = useState(false)
  const [drawStart, setDrawStart] = useState<{ x: number; y: number } | null>(null)
  const [drawEnd, setDrawEnd] = useState<{ x: number; y: number } | null>(null)
  const [authNote, setAuthNote] = useState<Record<string, string>>({})

  const imageContainerRef = useRef<HTMLDivElement>(null)

  const selectedImage = images.find((img) => img.id === selectedImageId) || null

  useEffect(() => {
    if (images.length > 0 && !selectedImageId) {
      setSelectedImageId(images[0].id)
    }
  }, [images, selectedImageId])

  const getImageRelativePos = useCallback(
    (clientX: number, clientY: number) => {
      if (!imageContainerRef.current) return null
      const rect = imageContainerRef.current.getBoundingClientRect()
      return {
        x: Math.max(0, Math.min(1, (clientX - rect.left) / rect.width)),
        y: Math.max(0, Math.min(1, (clientY - rect.top) / rect.height)),
      }
    },
    []
  )

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (!selectedImage) return
      const pos = getImageRelativePos(e.clientX, e.clientY)
      if (!pos) return
      setIsDrawing(true)
      setDrawStart(pos)
      setDrawEnd(pos)
    },
    [selectedImage, getImageRelativePos]
  )

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!isDrawing) return
      const pos = getImageRelativePos(e.clientX, e.clientY)
      if (!pos) return
      setDrawEnd(pos)
    },
    [isDrawing, getImageRelativePos]
  )

  const handleMouseUp = useCallback(() => {
    if (!isDrawing || !drawStart || !drawEnd || !selectedImage) {
      setIsDrawing(false)
      return
    }

    const x = Math.min(drawStart.x, drawEnd.x)
    const y = Math.min(drawStart.y, drawEnd.y)
    const width = Math.abs(drawEnd.x - drawStart.x)
    const height = Math.abs(drawEnd.y - drawStart.y)

    if (width > 0.01 && height > 0.01) {
      const newRegion: SensitiveRegion = {
        id: generateId(),
        type: selectedType,
        x,
        y,
        width,
        height,
        maskStyle: selectedMask,
      }
      updateImage(selectedImage.id, {
        sensitiveRegions: [...selectedImage.sensitiveRegions, newRegion],
      })
    }

    setIsDrawing(false)
    setDrawStart(null)
    setDrawEnd(null)
  }, [isDrawing, drawStart, drawEnd, selectedImage, selectedType, selectedMask, updateImage])

  const handleDeleteRegion = useCallback(
    (regionId: string) => {
      if (!selectedImage) return
      updateImage(selectedImage.id, {
        sensitiveRegions: selectedImage.sensitiveRegions.filter((r) => r.id !== regionId),
      })
    },
    [selectedImage, updateImage]
  )

  const handleClearRegions = useCallback(() => {
    if (!selectedImage) return
    updateImage(selectedImage.id, { sensitiveRegions: [] })
  }, [selectedImage, updateImage])

  const handleSaveAuth = useCallback(() => {
    if (!selectedImage) return
    const note = authNote[selectedImage.id] || ''
    updateImage(selectedImage.id, { pendingReason: note })
  }, [selectedImage, authNote, updateImage])

  const authorizedCount = images.filter((i) => i.authStatus === 'authorized').length
  const unauthorizedCount = images.filter((i) => i.authStatus === 'unauthorized').length
  const restrictedCount = images.filter((i) => i.authStatus === 'restricted').length

  const previewRect =
    isDrawing && drawStart && drawEnd
      ? {
          x: Math.min(drawStart.x, drawEnd.x) * 100,
          y: Math.min(drawStart.y, drawEnd.y) * 100,
          width: Math.abs(drawEnd.x - drawStart.x) * 100,
          height: Math.abs(drawEnd.y - drawStart.y) * 100,
        }
      : null

  return (
    <div className="h-full flex flex-col bg-dark-800">
      <div className="flex-1 flex min-h-0">
        <div className="w-[200px] shrink-0 border-r border-dark-500 bg-dark-700 flex flex-col">
          <div className="px-3 py-2.5 border-b border-dark-500">
            <h2 className="text-xs font-semibold text-gray-300 font-mono tracking-wide">
              图片列表
            </h2>
            <p className="text-[10px] text-gray-600 mt-0.5">{images.length} 张图片</p>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-2">
            {images.map((img) => (
              <div
                key={img.id}
                className={`rounded-lg overflow-hidden border transition-all duration-150 ${
                  img.id === selectedImageId
                    ? 'border-accent ring-1 ring-accent/30'
                    : 'border-dark-500 hover:border-dark-400'
                }`}
              >
                <ThumbnailCard
                  image={img}
                  showAuth
                  showAngle
                  onClick={() => setSelectedImageId(img.id)}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="flex-1 flex flex-col min-w-0">
          <div className="px-4 py-2 border-b border-dark-500 bg-dark-700 flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] text-gray-500 font-mono">区域类型</span>
              {TYPE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setSelectedType(opt.value)}
                  className={`flex items-center gap-1 px-2 py-1 rounded text-[11px] font-mono transition-colors ${
                    selectedType === opt.value
                      ? 'bg-accent/20 text-accent-light border border-accent/40'
                      : 'bg-dark-600 text-gray-400 border border-dark-500 hover:border-dark-400'
                  }`}
                >
                  {opt.icon}
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="w-px h-5 bg-dark-500" />

            <div className="flex items-center gap-1.5">
              <span className="text-[10px] text-gray-500 font-mono">遮罩样式</span>
              {MASK_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setSelectedMask(opt.value)}
                  className={`flex items-center gap-1 px-2 py-1 rounded text-[11px] font-mono transition-colors ${
                    selectedMask === opt.value
                      ? 'bg-accent/20 text-accent-light border border-accent/40'
                      : 'bg-dark-600 text-gray-400 border border-dark-500 hover:border-dark-400'
                  }`}
                >
                  {opt.icon}
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="w-px h-5 bg-dark-500" />

            <button
              onClick={() => {
                if (selectedImage) setIsDrawing(false)
              }}
              className="flex items-center gap-1 px-2 py-1 rounded text-[11px] font-mono bg-accent/20 text-accent-light border border-accent/40 hover:bg-accent/30 transition-colors"
            >
              <Plus size={12} />
              添加区域
            </button>

            <button
              onClick={handleClearRegions}
              className="flex items-center gap-1 px-2 py-1 rounded text-[11px] font-mono bg-danger/20 text-danger border border-danger/40 hover:bg-danger/30 transition-colors"
            >
              <Trash2 size={12} />
              清除
            </button>
          </div>

          <div className="flex-1 relative bg-dark-800 flex items-center justify-center overflow-hidden p-4">
            {selectedImage ? (
              <div
                ref={imageContainerRef}
                className="relative max-w-full max-h-full select-none"
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                style={{ cursor: 'crosshair' }}
              >
                <img
                  src={selectedImage.dataUrl}
                  alt={selectedImage.name}
                  className="max-w-full max-h-[calc(100vh-280px)] object-contain rounded"
                  draggable={false}
                />

                {selectedImage.sensitiveRegions.map((region) => (
                  <div
                    key={region.id}
                    className="absolute border-2 rounded-sm group"
                    style={{
                      left: `${region.x * 100}%`,
                      top: `${region.y * 100}%`,
                      width: `${region.width * 100}%`,
                      height: `${region.height * 100}%`,
                      borderColor: TYPE_COLORS[region.type],
                      backgroundColor: `${TYPE_COLORS[region.type]}25`,
                    }}
                  >
                    <div
                      className="absolute -top-5 left-0 px-1.5 py-0.5 rounded-t text-[9px] font-mono text-white whitespace-nowrap"
                      style={{ backgroundColor: TYPE_COLORS[region.type] }}
                    >
                      {TYPE_OPTIONS.find((t) => t.value === region.type)?.label} ·{' '}
                      {MASK_OPTIONS.find((m) => m.value === region.maskStyle)?.label}
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDeleteRegion(region.id)
                      }}
                      className="absolute -top-2 -right-2 w-4 h-4 bg-danger rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X size={10} className="text-white" />
                    </button>
                  </div>
                ))}

                {previewRect && (
                  <div
                    className="absolute border-2 border-dashed rounded-sm pointer-events-none"
                    style={{
                      left: `${previewRect.x}%`,
                      top: `${previewRect.y}%`,
                      width: `${previewRect.width}%`,
                      height: `${previewRect.height}%`,
                      borderColor: TYPE_COLORS[selectedType],
                      backgroundColor: `${TYPE_COLORS[selectedType]}15`,
                    }}
                  />
                )}
              </div>
            ) : (
              <div className="text-gray-500 text-sm font-mono">请选择一张图片</div>
            )}
          </div>
        </div>

        <div className="w-[220px] shrink-0 border-l border-dark-500 bg-dark-700 flex flex-col">
          <div className="px-3 py-2.5 border-b border-dark-500">
            <h2 className="text-xs font-semibold text-gray-300 font-mono tracking-wide">
              授权状态
            </h2>
          </div>

          {selectedImage ? (
            <div className="flex-1 flex flex-col p-3 space-y-4">
              <div>
                <div className="text-[10px] text-gray-500 font-mono mb-1.5">当前图片</div>
                <div className="text-xs text-gray-300 font-mono truncate">
                  {selectedImage.name}
                </div>
                <div className="text-[10px] text-gray-500 font-mono mt-0.5">
                  {getAngleLabel(selectedImage.angle)} · {selectedImage.sensitiveRegions.length} 个敏感区域
                </div>
              </div>

              <div>
                <label className="text-[10px] text-gray-500 font-mono mb-1.5 block">
                  授权状态
                </label>
                <select
                  value={selectedImage.authStatus}
                  onChange={(e) =>
                    setAuthStatus(
                      selectedImage.id,
                      e.target.value as 'authorized' | 'unauthorized' | 'restricted'
                    )
                  }
                  className="w-full bg-dark-600 border border-dark-500 text-gray-200 text-xs font-mono rounded px-2 py-1.5 focus:border-accent focus:outline-none"
                >
                  <option value="authorized">已授权</option>
                  <option value="unauthorized">未授权</option>
                  <option value="restricted">受限</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] text-gray-500 font-mono mb-1.5 block">
                  备注
                </label>
                <textarea
                  value={authNote[selectedImage.id] || ''}
                  onChange={(e) =>
                    setAuthNote((prev) => ({ ...prev, [selectedImage.id]: e.target.value }))
                  }
                  placeholder="输入备注信息..."
                  className="w-full bg-dark-600 border border-dark-500 text-gray-200 text-xs font-mono rounded px-2 py-1.5 h-20 resize-none focus:border-accent focus:outline-none placeholder:text-gray-600"
                />
              </div>

              <button
                onClick={handleSaveAuth}
                className="flex items-center justify-center gap-1.5 w-full px-3 py-2 bg-accent/20 text-accent-light border border-accent/40 rounded text-xs font-mono hover:bg-accent/30 transition-colors"
              >
                <Save size={12} />
                保存
              </button>

              <div className="border-t border-dark-500 pt-3">
                <div className="text-[10px] text-gray-500 font-mono mb-2">敏感区域列表</div>
                {selectedImage.sensitiveRegions.length === 0 ? (
                  <div className="text-[10px] text-gray-600 font-mono">无敏感区域</div>
                ) : (
                  <div className="space-y-1 max-h-[200px] overflow-y-auto">
                    {selectedImage.sensitiveRegions.map((region, idx) => (
                      <div
                        key={region.id}
                        className="flex items-center justify-between bg-dark-600 border border-dark-500 rounded px-2 py-1"
                      >
                        <div className="flex items-center gap-1.5 min-w-0">
                          <div
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: TYPE_COLORS[region.type] }}
                          />
                          <span className="text-[10px] text-gray-300 font-mono truncate">
                            {TYPE_OPTIONS.find((t) => t.value === region.type)?.label} #{idx + 1}
                          </span>
                        </div>
                        <button
                          onClick={() => handleDeleteRegion(region.id)}
                          className="shrink-0 text-gray-600 hover:text-danger transition-colors"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-gray-600 text-xs font-mono">未选择图片</div>
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-dark-500 bg-dark-700">
        <div className="flex items-center justify-between px-4 py-2">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-success" />
              <span className="text-[11px] font-mono text-gray-400">
                已授权 <span className="text-success font-semibold">{authorizedCount}</span>
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <ShieldOff size={14} className="text-danger" />
              <span className="text-[11px] font-mono text-gray-400">
                未授权 <span className="text-danger font-semibold">{unauthorizedCount}</span>
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <ShieldAlert size={14} className="text-warning" />
              <span className="text-[11px] font-mono text-gray-400">
                受限 <span className="text-warning font-semibold">{restrictedCount}</span>
              </span>
            </div>
            <div className="w-px h-4 bg-dark-500" />
            <div className="flex items-center gap-1.5">
              <FileText size={14} className="text-gray-500" />
              <span className="text-[11px] font-mono text-gray-500">
                共 {images.length} 张
              </span>
            </div>
          </div>

          <button
            onClick={() => navigate('/export')}
            className="flex items-center gap-2 px-4 py-1.5 bg-accent text-white text-xs font-mono rounded hover:bg-accent/90 transition-colors"
          >
            进入导出中心
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  )
}
