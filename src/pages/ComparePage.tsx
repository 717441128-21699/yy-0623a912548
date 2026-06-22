import { useState, useCallback, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@/store/useStore'
import ThumbnailCard from '@/components/ThumbnailCard'
import { getAngleLabel } from '@/utils/helpers'
import {
  Columns2,
  Rows2,
  Layers,
  Wand2,
  Play,
  ArrowRight,
  ChevronRight,
  ShieldCheck,
  Loader2,
  CheckCircle2,
} from 'lucide-react'
import type { CompareLayout } from '@/types'

const LAYOUT_OPTIONS: { key: CompareLayout; icon: typeof Columns2; label: string }[] = [
  { key: 'side-by-side', icon: Columns2, label: '左右' },
  { key: 'top-bottom', icon: Rows2, label: '上下' },
  { key: 'overlay', icon: Layers, label: '叠加' },
]

export default function ComparePage() {
  const navigate = useNavigate()
  const images = useStore((s) => s.images)
  const comparePairs = useStore((s) => s.comparePairs)
  const clientGroups = useStore((s) => s.clientGroups)
  const generateComparePairs = useStore((s) => s.generateComparePairs)
  const setComparePairs = useStore((s) => s.setComparePairs)
  const setCurrentStep = useStore((s) => s.setCurrentStep)

  const [selectedPairId, setSelectedPairId] = useState<string | null>(null)
  const [globalLayout, setGlobalLayout] = useState<CompareLayout>('side-by-side')
  const [pairLayouts, setPairLayouts] = useState<Record<string, CompareLayout>>({})
  const [isGenerating, setIsGenerating] = useState(false)
  const [generateProgress, setGenerateProgress] = useState(0)
  const [overlayPosition, setOverlayPosition] = useState(50)
  const overlayRef = useRef<HTMLDivElement>(null)
  const isDragging = useRef(false)

  useEffect(() => {
    if (comparePairs.length > 0 && !selectedPairId) {
      setSelectedPairId(comparePairs[0].id)
    }
  }, [comparePairs, selectedPairId])

  const selectedPair = comparePairs.find((p) => p.id === selectedPairId) || null
  const preOpImage = selectedPair ? images.find((i) => i.id === selectedPair.preOpImageId) : null
  const postOpImage = selectedPair ? images.find((i) => i.id === selectedPair.postOpImageId) : null

  const effectiveLayout = selectedPair
    ? pairLayouts[selectedPair.id] || selectedPair.layout || globalLayout
    : globalLayout

  const handleAutoPair = useCallback(() => {
    generateComparePairs()
  }, [generateComparePairs])

  const handlePairLayoutChange = useCallback((pairId: string, layout: CompareLayout) => {
    setPairLayouts((prev) => ({ ...prev, [pairId]: layout }))
  }, [])

  const handleGenerateAll = useCallback(() => {
    if (comparePairs.length === 0) return
    setIsGenerating(true)
    setGenerateProgress(0)
    const total = comparePairs.length
    let current = 0
    const interval = setInterval(() => {
      current++
      setGenerateProgress(Math.round((current / total) * 100))
      if (current >= total) {
        clearInterval(interval)
        setTimeout(() => {
          setIsGenerating(false)
          setGenerateProgress(0)
        }, 500)
      }
    }, 300)
  }, [comparePairs.length])

  const handleOverlayMouseDown = useCallback((e: React.MouseEvent) => {
    isDragging.current = true
    updateOverlayPosition(e)
  }, [])

  const handleOverlayMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging.current) return
    updateOverlayPosition(e)
  }, [])

  const handleOverlayMouseUp = useCallback(() => {
    isDragging.current = false
  }, [])

  function updateOverlayPosition(e: React.MouseEvent) {
    if (!overlayRef.current) return
    const rect = overlayRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const percent = Math.max(0, Math.min(100, (x / rect.width) * 100))
    setOverlayPosition(percent)
  }

  const handleNavigateSensitive = useCallback(() => {
    setCurrentStep('sensitive')
    navigate('/sensitive')
  }, [navigate, setCurrentStep])

  return (
    <div className="flex flex-col h-full bg-dark-800">
      <div className="flex items-center justify-between px-4 py-2.5 bg-dark-700 border-b border-dark-500">
        <div className="flex items-center gap-3">
          <button
            onClick={handleAutoPair}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-accent/20 text-accent hover:bg-accent/30 rounded text-sm font-mono transition-colors"
          >
            <Wand2 size={14} />
            自动配对
          </button>
          <div className="w-px h-5 bg-dark-500" />
          <div className="flex items-center gap-1">
            {LAYOUT_OPTIONS.map((opt) => {
              const Icon = opt.icon
              return (
                <button
                  key={opt.key}
                  onClick={() => setGlobalLayout(opt.key)}
                  className={`flex items-center gap-1 px-2.5 py-1.5 rounded text-xs font-mono transition-colors ${
                    globalLayout === opt.key
                      ? 'bg-dark-500 text-white'
                      : 'text-gray-400 hover:text-gray-200 hover:bg-dark-600'
                  }`}
                >
                  <Icon size={13} />
                  {opt.label}
                </button>
              )
            })}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-500 font-mono">
            {comparePairs.length} 组配对
          </span>
          <button
            onClick={handleGenerateAll}
            disabled={isGenerating || comparePairs.length === 0}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-sm font-mono transition-colors ${
              isGenerating
                ? 'bg-success/20 text-success cursor-wait'
                : comparePairs.length === 0
                ? 'bg-dark-600 text-gray-600 cursor-not-allowed'
                : 'bg-success/20 text-success hover:bg-success/30'
            }`}
          >
            {isGenerating ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                生成中 {generateProgress}%
              </>
            ) : (
              <>
                <Play size={14} />
                全部生成
              </>
            )}
          </button>
        </div>
      </div>

      {isGenerating && (
        <div className="h-1 bg-dark-600">
          <div
            className="h-full bg-success transition-all duration-300 ease-out"
            style={{ width: `${generateProgress}%` }}
          />
        </div>
      )}

      <div className="flex flex-1 min-h-0">
        <div className="w-64 border-r border-dark-500 bg-dark-700 overflow-y-auto">
          {comparePairs.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-500 gap-2">
              <Wand2 size={24} />
              <span className="text-xs font-mono">点击「自动配对」生成对比组</span>
            </div>
          ) : (
            <div className="p-2 space-y-1">
              {comparePairs.map((pair, idx) => {
                const preImg = images.find((i) => i.id === pair.preOpImageId)
                const postImg = images.find((i) => i.id === pair.postOpImageId)
                const isActive = pair.id === selectedPairId
                return (
                  <div
                    key={pair.id}
                    onClick={() => setSelectedPairId(pair.id)}
                    className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-dark-500 ring-1 ring-accent/40'
                        : 'hover:bg-dark-600'
                    }`}
                  >
                    <span className="text-[10px] font-mono text-gray-500 w-4 text-right shrink-0">
                      {idx + 1}
                    </span>
                    <div className="flex-1 min-w-0 flex items-center gap-1.5">
                      {preImg && (
                        <div className="w-10 h-10 rounded overflow-hidden shrink-0 bg-dark-600">
                          <img
                            src={preImg.thumbnailUrl}
                            alt={preImg.name}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                        </div>
                      )}
                      <ArrowRight size={12} className="text-gray-500 shrink-0" />
                      {postImg && (
                        <div className="w-10 h-10 rounded overflow-hidden shrink-0 bg-dark-600">
                          <img
                            src={postImg.thumbnailUrl}
                            alt={postImg.name}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                        </div>
                      )}
                    </div>
                    <span className="text-[10px] font-mono text-gray-400 shrink-0">
                      {getAngleLabel(pair.angle)}
                    </span>
                    {isGenerating && idx < Math.round((generateProgress / 100) * comparePairs.length) && (
                      <CheckCircle2 size={12} className="text-success shrink-0" />
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>

        <div className="flex-1 flex flex-col min-w-0 bg-dark-800">
          <div className="flex-1 flex flex-col min-h-0 p-4">
            {selectedPair && preOpImage && postOpImage ? (
              <>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-gray-400">
                      对比 #{comparePairs.indexOf(selectedPair) + 1}
                    </span>
                    <span className="text-xs font-mono px-1.5 py-0.5 rounded bg-dark-600 text-gray-300">
                      {getAngleLabel(selectedPair.angle)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    {LAYOUT_OPTIONS.map((opt) => {
                      const Icon = opt.icon
                      const active = effectiveLayout === opt.key
                      return (
                        <button
                          key={opt.key}
                          onClick={() => handlePairLayoutChange(selectedPair.id, opt.key)}
                          className={`p-1.5 rounded transition-colors ${
                            active ? 'bg-dark-500 text-white' : 'text-gray-500 hover:text-gray-300'
                          }`}
                          title={opt.label}
                        >
                          <Icon size={14} />
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="flex-1 min-h-0 flex items-center justify-center">
                  {effectiveLayout === 'side-by-side' && (
                    <div className="flex items-stretch gap-4 h-full max-h-full">
                      <div className="flex-1 flex flex-col min-w-0">
                        <span className="text-xs font-mono text-accent mb-1.5 tracking-wider">术前</span>
                        <div className="flex-1 rounded-lg overflow-hidden bg-dark-600 border border-dark-500 flex items-center justify-center">
                          <img
                            src={preOpImage.dataUrl}
                            alt="术前"
                            className="max-w-full max-h-full object-contain"
                          />
                        </div>
                      </div>
                      <div className="flex-1 flex flex-col min-w-0">
                        <span className="text-xs font-mono text-success mb-1.5 tracking-wider">术后</span>
                        <div className="flex-1 rounded-lg overflow-hidden bg-dark-600 border border-dark-500 flex items-center justify-center">
                          <img
                            src={postOpImage.dataUrl}
                            alt="术后"
                            className="max-w-full max-h-full object-contain"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {effectiveLayout === 'top-bottom' && (
                    <div className="flex flex-col gap-4 w-full h-full max-h-full">
                      <div className="flex-1 flex flex-col min-h-0">
                        <span className="text-xs font-mono text-accent mb-1.5 tracking-wider">术前</span>
                        <div className="flex-1 rounded-lg overflow-hidden bg-dark-600 border border-dark-500 flex items-center justify-center">
                          <img
                            src={preOpImage.dataUrl}
                            alt="术前"
                            className="max-w-full max-h-full object-contain"
                          />
                        </div>
                      </div>
                      <div className="flex-1 flex flex-col min-h-0">
                        <span className="text-xs font-mono text-success mb-1.5 tracking-wider">术后</span>
                        <div className="flex-1 rounded-lg overflow-hidden bg-dark-600 border border-dark-500 flex items-center justify-center">
                          <img
                            src={postOpImage.dataUrl}
                            alt="术后"
                            className="max-w-full max-h-full object-contain"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {effectiveLayout === 'overlay' && (
                    <div
                      ref={overlayRef}
                      className="relative w-full h-full rounded-lg overflow-hidden bg-dark-600 border border-dark-500 select-none cursor-col-resize"
                      onMouseDown={handleOverlayMouseDown}
                      onMouseMove={handleOverlayMouseMove}
                      onMouseUp={handleOverlayMouseUp}
                      onMouseLeave={handleOverlayMouseUp}
                    >
                      <div className="absolute inset-0 flex items-center justify-center">
                        <img
                          src={postOpImage.dataUrl}
                          alt="术后"
                          className="max-w-full max-h-full object-contain"
                        />
                      </div>
                      <div
                        className="absolute inset-0 flex items-center justify-center"
                        style={{ clipPath: `inset(0 ${100 - overlayPosition}% 0 0)` }}
                      >
                        <img
                          src={preOpImage.dataUrl}
                          alt="术前"
                          className="max-w-full max-h-full object-contain"
                        />
                      </div>
                      <div
                        className="absolute top-0 bottom-0 w-0.5 bg-accent z-10 pointer-events-none"
                        style={{ left: `${overlayPosition}%` }}
                      >
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-dark-700 border-2 border-accent flex items-center justify-center">
                          <Columns2 size={10} className="text-accent" />
                        </div>
                      </div>
                      <div className="absolute top-2 left-2 z-10">
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-dark-800/80 text-accent">
                          术前
                        </span>
                      </div>
                      <div className="absolute top-2 right-2 z-10">
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-dark-800/80 text-success">
                          术后
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-4 mt-3 text-[11px] font-mono text-gray-500">
                  <span>术前: {preOpImage.name}</span>
                  <span>术后: {postOpImage.name}</span>
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-gray-500 gap-3">
                {comparePairs.length === 0 ? (
                  <>
                    <Wand2 size={32} className="text-gray-600" />
                    <span className="text-sm font-mono">请先点击「自动配对」</span>
                  </>
                ) : (
                  <span className="text-sm font-mono">请从左侧选择一组配对</span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between px-4 py-2.5 bg-dark-700 border-t border-dark-500">
        <div className="flex items-center gap-2 text-xs text-gray-500 font-mono">
          <span>{images.length} 张图片</span>
          <span className="text-dark-500">|</span>
          <span>{clientGroups.length} 个客户组</span>
          <span className="text-dark-500">|</span>
          <span>{comparePairs.length} 组对比</span>
        </div>
        <button
          onClick={handleNavigateSensitive}
          disabled={comparePairs.length === 0}
          className={`flex items-center gap-1.5 px-4 py-2 rounded text-sm font-mono transition-colors ${
            comparePairs.length === 0
              ? 'bg-dark-600 text-gray-600 cursor-not-allowed'
              : 'bg-accent text-white hover:bg-accent/90'
          }`}
        >
          进入敏感处理
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  )
}
