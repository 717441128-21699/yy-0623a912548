import { useState, useRef, useCallback, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore, createDemoImages } from '@/store/useStore'
import ThumbnailCard from '@/components/ThumbnailCard'
import { formatFileSize, formatDate, STEPS } from '@/utils/helpers'
import type { ImageItem, AngleType } from '@/types'
import {
  Upload,
  FolderOpen,
  Trash2,
  Play,
  CheckSquare,
  Square,
  ArrowUpDown,
  Filter,
  Images,
  Copy,
  CalendarRange,
} from 'lucide-react'

type SortKey = 'date' | 'name' | 'size'

export default function ImportPage() {
  const navigate = useNavigate()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const images = useStore((s) => s.images)
  const addImages = useStore((s) => s.addImages)
  const removeImages = useStore((s) => s.removeImages)
  const selectedImageIds = useStore((s) => s.selectedImageIds)
  const setSelectedImageIds = useStore((s) => s.setSelectedImageIds)
  const toggleImageSelection = useStore((s) => s.toggleImageSelection)
  const setProcessing = useStore((s) => s.setProcessing)
  const isProcessing = useStore((s) => s.isProcessing)
  const processingProgress = useStore((s) => s.processingProgress)
  const setCurrentStep = useStore((s) => s.setCurrentStep)
  const runSmartGrouping = useStore((s) => s.runSmartGrouping)

  const [isDragOver, setIsDragOver] = useState(false)
  const [sortBy, setSortBy] = useState<SortKey>('date')
  const [angleFilter, setAngleFilter] = useState<AngleType | 'all'>('all')

  const allSelected = images.length > 0 && selectedImageIds.length === images.length

  const stats = useMemo(() => {
    const total = images.length
    const uniqueIds = new Set(images.map((img) => img.id))
    const deduped = total - uniqueIds.size
    const dates = images.map((img) => img.exifDate ? new Date(img.exifDate).getTime() : 0).filter(Boolean)
    const timeSpan = dates.length >= 2
      ? `${formatDate(new Date(Math.min(...dates)).toISOString())} ~ ${formatDate(new Date(Math.max(...dates)).toISOString())}`
      : dates.length === 1
        ? formatDate(new Date(dates[0]).toISOString())
        : '-'
    return { total, deduped, timeSpan }
  }, [images])

  const sortedFilteredImages = useMemo(() => {
    let result = [...images]
    if (angleFilter !== 'all') {
      result = result.filter((img) => img.angle === angleFilter)
    }
    result.sort((a, b) => {
      switch (sortBy) {
        case 'date':
          return (b.exifDate ? new Date(b.exifDate).getTime() : 0) - (a.exifDate ? new Date(a.exifDate).getTime() : 0)
        case 'name':
          return a.name.localeCompare(b.name)
        case 'size':
          return b.fileSize - a.fileSize
        default:
          return 0
      }
    })
    return result
  }, [images, sortBy, angleFilter])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }, [])

  function createImageFromFile(file: File, index: number): ImageItem {
    const id = `${Date.now()}-${index}-${file.name}`
    const url = URL.createObjectURL(file)
    return {
      id,
      name: file.name,
      dataUrl: url,
      thumbnailUrl: url,
      exifDate: new Date(file.lastModified).toISOString(),
      exifDevice: undefined,
      fileSize: file.size,
      width: 0,
      height: 0,
      angle: 'unknown',
      blurScore: 0,
      sensitiveRegions: [],
      authStatus: 'unauthorized',
      isPending: false,
    }
  }

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragOver(false)
      const files = Array.from(e.dataTransfer.files).filter((f) =>
        f.type.startsWith('image/')
      )
      if (files.length === 0) return
      const newImages = files.map((file, i) => createImageFromFile(file, i))
      addImages(newImages)
    },
    [addImages]
  )

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files ?? []).filter((f) =>
        f.type.startsWith('image/')
      )
      if (files.length === 0) return
      const newImages = files.map((file, i) => createImageFromFile(file, i))
      addImages(newImages)
      if (fileInputRef.current) fileInputRef.current.value = ''
    },
    [addImages]
  )

  const handleLoadDemo = useCallback(() => {
    const demo = createDemoImages()
    addImages(demo)
  }, [addImages])

  const handleSelectAll = useCallback(() => {
    setSelectedImageIds(images.map((img) => img.id))
  }, [images, setSelectedImageIds])

  const handleSelectNone = useCallback(() => {
    setSelectedImageIds([])
  }, [setSelectedImageIds])

  const handleDeleteSelected = useCallback(() => {
    if (selectedImageIds.length === 0) return
    removeImages(selectedImageIds)
  }, [selectedImageIds, removeImages])

  const handleStartGrouping = useCallback(() => {
    if (images.length === 0) return
    setCurrentStep('group')
    setProcessing(true, 0)
    setTimeout(() => {
      runSmartGrouping()
      setProcessing(false, 100)
      navigate('/group')
    }, 800)
  }, [images, setCurrentStep, setProcessing, runSmartGrouping, navigate])

  const angleFilterOptions: { value: AngleType | 'all'; label: string }[] = [
    { value: 'all', label: '全部' },
    { value: 'front', label: '正面' },
    { value: 'left', label: '左侧' },
    { value: 'right', label: '右侧' },
    { value: 'local', label: '局部' },
    { value: 'unknown', label: '未知' },
  ]

  return (
    <div className="flex flex-col h-full gap-4 p-6 overflow-auto">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`
          flex flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed
          py-16 cursor-pointer transition-colors
          ${isDragOver
            ? 'border-accent bg-accent/5'
            : 'border-dark-500 hover:border-dark-400 bg-dark-800/50'
          }
        `}
      >
        <Upload
          size={40}
          className={isDragOver ? 'text-accent' : 'text-dark-400'}
        />
        <span
          className={`text-sm font-mono ${
            isDragOver ? 'text-accent' : 'text-dark-400'
          }`}
        >
          拖入照片文件夹或点击上传
        </span>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />
      </div>

      <div className="flex items-center gap-6 px-4 py-3 rounded-lg bg-dark-700">
        <div className="flex items-center gap-2">
          <Images size={16} className="text-accent" />
          <span className="text-xs text-dark-400 font-mono">已导入总数</span>
          <span className="text-sm text-white font-mono">{stats.total}</span>
        </div>
        <div className="w-px h-4 bg-dark-500" />
        <div className="flex items-center gap-2">
          <Copy size={16} className="text-warning" />
          <span className="text-xs text-dark-400 font-mono">去重数</span>
          <span className="text-sm text-white font-mono">{stats.deduped}</span>
        </div>
        <div className="w-px h-4 bg-dark-500" />
        <div className="flex items-center gap-2">
          <CalendarRange size={16} className="text-success" />
          <span className="text-xs text-dark-400 font-mono">时间跨度</span>
          <span className="text-sm text-white font-mono">{stats.timeSpan}</span>
        </div>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <button
          onClick={handleLoadDemo}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-dark-600 hover:bg-dark-500 text-xs text-white font-mono transition-colors"
        >
          <FolderOpen size={14} />
          加载演示数据
        </button>
        <button
          onClick={handleStartGrouping}
          disabled={images.length === 0 || isProcessing}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-accent hover:bg-accent/80 disabled:opacity-40 disabled:cursor-not-allowed text-xs text-white font-mono transition-colors"
        >
          <Play size={14} />
          {isProcessing ? `处理中 ${processingProgress}%` : '开始智能分组'}
        </button>
        <button
          onClick={handleDeleteSelected}
          disabled={selectedImageIds.length === 0}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-danger/80 hover:bg-danger disabled:opacity-40 disabled:cursor-not-allowed text-xs text-white font-mono transition-colors"
        >
          <Trash2 size={14} />
          删除选中
        </button>
        <div className="w-px h-5 bg-dark-500 mx-1" />
        <button
          onClick={allSelected ? handleSelectNone : handleSelectAll}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-dark-600 hover:bg-dark-500 text-xs text-white font-mono transition-colors"
        >
          {allSelected ? <Square size={14} /> : <CheckSquare size={14} />}
          {allSelected ? '取消全选' : '全选'}
        </button>

        <div className="flex-1" />

        <div className="flex items-center gap-2">
          <ArrowUpDown size={14} className="text-dark-400" />
          {(['date', 'name', 'size'] as SortKey[]).map((key) => (
            <button
              key={key}
              onClick={() => setSortBy(key)}
              className={`px-2 py-1 rounded text-xs font-mono transition-colors ${
                sortBy === key
                  ? 'bg-accent/20 text-accent'
                  : 'text-dark-400 hover:text-white'
              }`}
            >
              {key === 'date' ? '日期' : key === 'name' ? '名称' : '大小'}
            </button>
          ))}
        </div>
        <div className="w-px h-5 bg-dark-500 mx-1" />
        <div className="flex items-center gap-2">
          <Filter size={14} className="text-dark-400" />
          {angleFilterOptions.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setAngleFilter(opt.value)}
              className={`px-2 py-1 rounded text-xs font-mono transition-colors ${
                angleFilter === opt.value
                  ? 'bg-accent/20 text-accent'
                  : 'text-dark-400 hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        {sortedFilteredImages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <span className="text-dark-400 text-sm font-mono">
              暂无导入影像，请拖入文件或加载演示数据
            </span>
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-3">
            {sortedFilteredImages.map((img) => (
              <ThumbnailCard
                key={img.id}
                image={img}
                selectable
                selected={selectedImageIds.includes(img.id)}
                onSelect={() => toggleImageSelection(img.id)}
                showAngle
                showDate
                showPending
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
