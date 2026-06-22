import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Clock,
  ChevronDown,
  ChevronRight,
  AlertTriangle,
  Users,
  Calendar,
  ArrowRight,
  ScanFace,
  Layers,
} from 'lucide-react'
import { useStore } from '@/store/useStore'
import ThumbnailCard from '@/components/ThumbnailCard'
import { getAngleLabel, formatDate } from '@/utils/helpers'
import type { FaceCluster, TimeCluster } from '@/types'

export default function GroupPage() {
  const navigate = useNavigate()
  const { images, faceClusters, timeClusters, setCurrentStep } = useStore()

  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [expandedClusters, setExpandedClusters] = useState<Set<string>>(new Set())

  const filteredFaceClusters = useMemo(() => {
    if (!selectedDate) return faceClusters
    const dateCluster = timeClusters.find((tc) => tc.date === selectedDate)
    if (!dateCluster) return faceClusters
    const dateImageIds = new Set(dateCluster.imageIds)
    return faceClusters.filter((fc) =>
      fc.imageIds.some((id) => dateImageIds.has(id))
    )
  }, [selectedDate, faceClusters, timeClusters])

  const toggleCluster = (clusterId: string) => {
    setExpandedClusters((prev) => {
      const next = new Set(prev)
      if (next.has(clusterId)) {
        next.delete(clusterId)
      } else {
        next.add(clusterId)
      }
      return next
    })
  }

  const getConfidenceColor = (confidence: number) => {
    if (confidence > 0.9) return 'bg-success'
    if (confidence > 0.7) return 'bg-accent'
    return 'bg-warning'
  }

  const getConfidenceTextColor = (confidence: number) => {
    if (confidence > 0.9) return 'text-success'
    if (confidence > 0.7) return 'text-accent'
    return 'text-warning'
  }

  const getConfidenceLabel = (confidence: number) => {
    if (confidence > 0.9) return '高置信'
    if (confidence > 0.7) return '中置信'
    return '低置信'
  }

  const getImageById = (id: string) => images.find((img) => img.id === id)

  const handleProceed = () => {
    setCurrentStep('verify')
    navigate('/verify')
  }

  const sortedTimeClusters = [...timeClusters].sort((a, b) =>
    a.date.localeCompare(b.date)
  )

  const totalImages = images.length
  const totalClusters = faceClusters.length

  return (
    <div className="flex flex-col h-full bg-dark-800 text-gray-200 font-mono">
      <div className="flex items-center justify-between px-6 py-3 border-b border-dark-600 bg-dark-700 shrink-0">
        <div className="flex items-center gap-3">
          <Layers className="w-5 h-5 text-accent" />
          <h1 className="text-lg font-bold tracking-wide">智能分组</h1>
          <span className="text-xs text-dark-400 ml-2">
            {totalImages} 张影像 / {totalClusters} 个分组
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs text-dark-400">
          <ScanFace className="w-4 h-4" />
          <span>人脸聚类 + 时间维度</span>
        </div>
      </div>

      <div className="flex flex-1 min-h-0">
        <div className="w-56 shrink-0 border-r border-dark-600 bg-dark-700 flex flex-col">
          <div className="px-4 py-3 border-b border-dark-600 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-accent" />
            <span className="text-sm font-semibold">时间线</span>
          </div>

          <div
            className={`px-4 py-2 cursor-pointer transition-colors border-b border-dark-600 ${
              selectedDate === null
                ? 'bg-accent/10 border-l-2 border-l-accent'
                : 'hover:bg-dark-600'
            }`}
            onClick={() => setSelectedDate(null)}
          >
            <div className="text-sm font-semibold">全部</div>
            <div className="text-xs text-dark-400">
              {totalImages} 张影像
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {sortedTimeClusters.map((tc) => (
              <div
                key={tc.date}
                className={`px-4 py-2 cursor-pointer transition-colors border-b border-dark-600 ${
                  selectedDate === tc.date
                    ? 'bg-accent/10 border-l-2 border-l-accent'
                    : 'hover:bg-dark-600'
                }`}
                onClick={() => setSelectedDate(tc.date)}
              >
                <div className="flex items-center gap-2">
                  <Clock className="w-3 h-3 text-dark-400" />
                  <span className="text-sm">{tc.label}</span>
                </div>
                <div className="text-xs text-dark-400 mt-1 ml-5">
                  {tc.imageIds.length} 张影像
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {filteredFaceClusters.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-dark-400">
              <Users className="w-12 h-12 mb-3" />
              <span className="text-sm">无匹配分组</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
              {filteredFaceClusters.map((cluster) => {
                const isExpanded = expandedClusters.has(cluster.id)
                const representative = getImageById(cluster.representativeImageId)
                const clusterImages = cluster.imageIds
                  .map((id) => getImageById(id))
                  .filter(Boolean) as typeof images
                const displayImages = isExpanded
                  ? clusterImages
                  : clusterImages.slice(0, 6)

                return (
                  <div
                    key={cluster.id}
                    className="bg-dark-700 border border-dark-600 rounded-lg overflow-hidden"
                  >
                    {cluster.crossDayHint && (
                      <div className="flex items-center gap-2 px-4 py-2 bg-warning/10 border-b border-warning/30 text-warning text-xs">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          疑似同一客户，跨{cluster.crossDaySpan ?? '多'}天拍摄
                        </span>
                      </div>
                    )}

                    <div className="p-4">
                      <div className="flex items-start gap-4 mb-3">
                        <div className="shrink-0 w-28 h-28 rounded-md overflow-hidden border border-dark-500 bg-dark-800">
                          {representative && (
                            <ThumbnailCard
                              image={representative}
                              selectable={false}
                              selected={false}
                              showAngle
                              showDate={false}
                              showPending={false}
                              showPreOp={false}
                              compact
                            />
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <Users className="w-4 h-4 text-accent" />
                            <span className="text-sm font-bold">
                              分组 {cluster.id.slice(-4)}
                            </span>
                            <span className="text-xs text-dark-400">
                              {clusterImages.length} 张
                            </span>
                          </div>

                          <div className="mt-2">
                            <div className="flex items-center justify-between text-xs mb-1">
                              <span className="text-dark-400">置信度</span>
                              <span
                                className={`font-semibold ${getConfidenceTextColor(cluster.confidence)}`}
                              >
                                {(cluster.confidence * 100).toFixed(1)}%{' '}
                                {getConfidenceLabel(cluster.confidence)}
                              </span>
                            </div>
                            <div className="w-full h-2 bg-dark-500 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all ${getConfidenceColor(cluster.confidence)}`}
                                style={{
                                  width: `${cluster.confidence * 100}%`,
                                }}
                              />
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-1 mt-2">
                            {clusterImages.slice(0, 4).map((img) =>
                              img ? (
                                <span
                                  key={img.id}
                                  className="px-1.5 py-0.5 text-[10px] bg-dark-600 text-dark-400 rounded"
                                >
                                  {getAngleLabel(img.angle ?? '')}
                                </span>
                              ) : null
                            )}
                            {clusterImages.length > 4 && (
                              <span className="px-1.5 py-0.5 text-[10px] text-dark-400">
                                +{clusterImages.length - 4}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 mt-2">
                        {displayImages.map(
                          (img) =>
                            img && (
                              <div
                                key={img.id}
                                className="w-14 h-14 rounded overflow-hidden border border-dark-500 bg-dark-800 cursor-pointer hover:border-accent transition-colors"
                              >
                                <img
                                  src={img.thumbnailUrl}
                                  alt={img.name}
                                  className="w-full h-full object-cover"
                                  loading="lazy"
                                />
                              </div>
                            )
                        )}
                        {clusterImages.length > 6 && !isExpanded && (
                          <div
                            className="w-14 h-14 rounded border border-dark-500 bg-dark-600 flex items-center justify-center cursor-pointer hover:border-accent transition-colors"
                            onClick={() => toggleCluster(cluster.id)}
                          >
                            <span className="text-xs text-dark-400">
                              +{clusterImages.length - 6}
                            </span>
                          </div>
                        )}
                      </div>

                      {clusterImages.length > 6 && (
                        <button
                          className="flex items-center gap-1 mt-3 text-xs text-dark-400 hover:text-accent transition-colors"
                          onClick={() => toggleCluster(cluster.id)}
                        >
                          {isExpanded ? (
                            <>
                              <ChevronDown className="w-3.5 h-3.5" />
                              <span>收起</span>
                            </>
                          ) : (
                            <>
                              <ChevronRight className="w-3.5 h-3.5" />
                              <span>展开全部 ({clusterImages.length})</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      <div className="shrink-0 px-6 py-3 border-t border-dark-600 bg-dark-700 flex items-center justify-between">
        <div className="text-xs text-dark-400">
          已筛选 {filteredFaceClusters.length} / {faceClusters.length} 个分组
          {selectedDate && (
            <span className="ml-2 text-accent">
              · 日期: {timeClusters.find(tc => tc.date === selectedDate)?.label ?? selectedDate}
            </span>
          )}
        </div>
        <button
          className="flex items-center gap-2 px-6 py-2 bg-accent hover:bg-accent/90 text-dark-800 font-bold text-sm rounded transition-colors"
          onClick={handleProceed}
        >
          <span>进入病例核对</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
