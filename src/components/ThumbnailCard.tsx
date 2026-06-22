import { useStore } from '@/store/useStore'
import { formatDate, getAngleLabel, formatFileSize } from '@/utils/helpers'
import { Check, AlertTriangle, Clock } from 'lucide-react'
import type { ImageItem } from '@/types'

interface ThumbnailCardProps {
  image: ImageItem
  selectable?: boolean
  selected?: boolean
  onSelect?: () => void
  onClick?: () => void
  showAngle?: boolean
  showDate?: boolean
  showAuth?: boolean
  showPending?: boolean
  showPreOp?: boolean
  compact?: boolean
}

export default function ThumbnailCard({
  image,
  selectable = false,
  selected = false,
  onSelect,
  onClick,
  showAngle = true,
  showDate = true,
  showAuth = false,
  showPending = true,
  showPreOp = false,
  compact = false,
}: ThumbnailCardProps) {
  const toggleSelection = useStore((s) => s.toggleImageSelection)

  function handleClick() {
    if (selectable) {
      toggleSelection(image.id)
      onSelect?.()
    }
    onClick?.()
  }

  const angleColorMap: Record<string, string> = {
    front: 'badge-blue',
    left: 'badge-green',
    right: 'badge-green',
    local: 'badge-yellow',
    unknown: 'badge-gray',
  }

  const authColorMap: Record<string, string> = {
    authorized: 'badge-green',
    unauthorized: 'badge-red',
    restricted: 'badge-yellow',
  }

  return (
    <div
      onClick={handleClick}
      className={`group relative rounded-lg overflow-hidden border transition-all duration-150 cursor-pointer ${
        selected
          ? 'border-accent ring-2 ring-accent/30'
          : 'border-dark-500 hover:border-dark-400 hover:shadow-lg'
      } ${compact ? 'w-28' : 'w-full'}`}
    >
      <div className={`relative ${compact ? 'h-28' : 'aspect-[3/4]'} bg-dark-600 overflow-hidden`}>
        <img
          src={image.thumbnailUrl}
          alt={image.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />

        {selectable && (
          <div
            className={`absolute top-2 left-2 w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
              selected ? 'bg-accent border-accent' : 'border-gray-400 bg-dark-800/60'
            }`}
          >
            {selected && <Check size={12} className="text-white" />}
          </div>
        )}

        {showPending && image.isPending && (
          <div className="absolute top-2 right-2">
            <div className="badge-red">
              <AlertTriangle size={10} className="mr-1" />
              {image.pendingReason || '待处理'}
            </div>
          </div>
        )}

        {showPreOp && (
          <div className="absolute bottom-2 left-2">
            <span
              className={`badge ${image.isPreOp ? 'badge-blue' : 'badge-green'}`}
            >
              {image.isPreOp ? '术前' : '术后'}
            </span>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-dark-900/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>

      {(!compact || showAngle) && (
        <div className={`px-2 py-1.5 bg-dark-700 ${compact ? 'hidden' : ''}`}>
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-gray-400 truncate font-mono">{image.name}</span>
            {showAngle && (
              <span className={angleColorMap[image.angle] || 'badge-gray'}>
                {getAngleLabel(image.angle)}
              </span>
            )}
          </div>
          {showDate && image.exifDate && (
            <div className="flex items-center gap-1 mt-0.5 text-[10px] text-gray-600">
              <Clock size={9} />
              <span>{formatDate(image.exifDate)}</span>
            </div>
          )}
          {showAuth && (
            <div className="flex items-center justify-between mt-0.5">
              <span className="text-[10px] text-gray-600">{formatFileSize(image.fileSize)}</span>
              <span className={authColorMap[image.authStatus] || 'badge-gray'}>
                {image.authStatus === 'authorized' ? '已授权' : image.authStatus === 'restricted' ? '受限' : '未授权'}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
