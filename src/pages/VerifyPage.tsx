import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ChevronDown,
  ChevronRight,
  Merge,
  RotateCcw,
  Check,
  User,
  FolderOpen,
  Stethoscope,
  Image as ImageIcon,
  ArrowRight,
  AlertCircle,
} from 'lucide-react'
import { useStore } from '@/store/useStore'
import ThumbnailCard from '@/components/ThumbnailCard'
import { getAngleLabel } from '@/utils/helpers'

export default function VerifyPage() {
  const navigate = useNavigate()
  const {
    images,
    faceClusters,
    clientGroups,
    duplicatePairs,
    assignClientToGroup,
    mergeImages,
    markAsNotPending,
    setCurrentStep,
  } = useStore()

  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null)
  const [pendingExpanded, setPendingExpanded] = useState(false)
  const [clientInputs, setClientInputs] = useState<
    Record<string, { clientName: string; projectName: string; doctorName: string }>
  >({})

  const getInput = (groupId: string) =>
    clientInputs[groupId] ?? { clientName: '', projectName: '', doctorName: '' }

  const setInputField = (
    groupId: string,
    field: 'clientName' | 'projectName' | 'doctorName',
    value: string
  ) => {
    setClientInputs((prev) => ({
      ...prev,
      [groupId]: { ...getInput(groupId), [field]: value },
    }))
  }

  const selectedCluster = faceClusters.find((g) => g.id === selectedGroupId) ?? null

  const selectedImages = selectedCluster
    ? images.filter((img) => selectedCluster.imageIds.includes(img.id))
    : []

  const preOpCount = selectedImages.filter((img) => img.isPreOp).length
  const postOpCount = selectedImages.length - preOpCount

  const pendingImages = images.filter((img) => img.isPending)

  const handleConfirm = (groupId: string) => {
    const input = getInput(groupId)
    if (!input.clientName.trim()) return
    const clientId = `client-${groupId}`
    assignClientToGroup(groupId, clientId, input.clientName, input.projectName, input.doctorName)
  }

  const handleMerge = (keepId: string, removeId: string) => {
    mergeImages(keepId, removeId)
  }

  const handleRestore = (imageId: string) => {
    markAsNotPending(imageId)
  }

  return (
    <div className="flex flex-col h-full bg-dark-800 text-gray-200 font-mono">
      <div className="flex flex-1 overflow-hidden">
        <div className="w-80 border-r border-dark-600 overflow-y-auto flex-shrink-0 bg-dark-700">
          <div className="p-3 border-b border-dark-600 bg-dark-700">
            <h2 className="text-sm font-bold tracking-wider text-gray-300 uppercase">
              分组列表
            </h2>
          </div>
          {faceClusters.map((fc) => {
            const groupImages = images.filter((img) => fc.imageIds.includes(img.id))
            const gPreOp = groupImages.filter((img) => img.isPreOp).length
            const gPostOp = groupImages.length - gPreOp
            const input = getInput(fc.id)
            const existingGroup = clientGroups.find((g) => g.id === fc.id)
            const isAssigned = existingGroup && existingGroup.clientName

            return (
              <div
                key={fc.id}
                className={`border-b border-dark-600 cursor-pointer transition-colors ${
                  selectedGroupId === fc.id
                    ? 'bg-dark-600'
                    : 'hover:bg-dark-700'
                }`}
                onClick={() => setSelectedGroupId(fc.id)}
              >
                <div className="p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-10 h-10 rounded bg-dark-500 flex items-center justify-center overflow-hidden flex-shrink-0">
                      {groupImages[0]?.thumbnailUrl ? (
                        <img
                          src={groupImages[0].thumbnailUrl}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <ImageIcon size={18} className="text-gray-500" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-gray-400 truncate">
                        人脸聚类
                        {isAssigned && ` · ${existingGroup?.clientName}`}
                      </div>
                      <div className="flex gap-2 mt-0.5">
                        <span className="text-xs px-1.5 py-0.5 rounded bg-accent/20 text-accent">
                          术前 {gPreOp}
                        </span>
                        <span className="text-xs px-1.5 py-0.5 rounded bg-success/20 text-success">
                          术后 {gPostOp}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center gap-1.5">
                      <User size={12} className="text-gray-500 flex-shrink-0" />
                      <input
                        type="text"
                        placeholder="客户姓名"
                        value={input.clientName}
                        onChange={(e) =>
                          setInputField(fc.id, 'clientName', e.target.value)
                        }
                        className="flex-1 bg-dark-500 border border-dark-400 rounded px-2 py-1 text-xs text-gray-200 placeholder:text-gray-600 focus:outline-none focus:border-accent"
                      />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <FolderOpen size={12} className="text-gray-500 flex-shrink-0" />
                      <input
                        type="text"
                        placeholder="项目名称"
                        value={input.projectName}
                        onChange={(e) =>
                          setInputField(fc.id, 'projectName', e.target.value)
                        }
                        className="flex-1 bg-dark-500 border border-dark-400 rounded px-2 py-1 text-xs text-gray-200 placeholder:text-gray-600 focus:outline-none focus:border-accent"
                      />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Stethoscope size={12} className="text-gray-500 flex-shrink-0" />
                      <input
                        type="text"
                        placeholder="医生姓名"
                        value={input.doctorName}
                        onChange={(e) =>
                          setInputField(fc.id, 'doctorName', e.target.value)
                        }
                        className="flex-1 bg-dark-500 border border-dark-400 rounded px-2 py-1 text-xs text-gray-200 placeholder:text-gray-600 focus:outline-none focus:border-accent"
                      />
                    </div>
                    <button
                      onClick={() => handleConfirm(fc.id)}
                      disabled={!input.clientName.trim()}
                      className="w-full flex items-center justify-center gap-1 bg-accent/80 hover:bg-accent disabled:bg-dark-500 disabled:text-gray-600 text-white text-xs py-1.5 rounded transition-colors"
                    >
                      <Check size={12} />
                      确认分配
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        <div className="flex-1 overflow-y-auto">
          {selectedCluster ? (
            <div className="p-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-lg font-bold text-gray-100">
                    分组 {selectedCluster.id.slice(-4)}
                  </h2>
                  <div className="flex gap-3 mt-1 text-xs text-gray-400">
                    <span className="text-accent">术前 {preOpCount}</span>
                    <span className="text-success">术后 {postOpCount}</span>
                    <span>共 {selectedImages.length} 张</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-3">
                {selectedImages.map((img) => (
                  <ThumbnailCard
                    key={img.id}
                    image={img}
                    showAngle
                    showDate
                    showPending
                    showPreOp
                  />
                ))}
              </div>

              {duplicatePairs.length > 0 && (
                <div className="mt-8">
                  <h3 className="text-sm font-bold text-warning mb-3 flex items-center gap-2">
                    <AlertCircle size={14} />
                    相似图片对
                  </h3>
                  <div className="space-y-3">
                    {duplicatePairs.map((pair) => {
                      const imgA = images.find((i) => i.id === pair.imageId1)
                      const imgB = images.find((i) => i.id === pair.imageId2)
                      if (!imgA || !imgB) return null

                      return (
                        <div
                          key={pair.id}
                          className="flex items-center gap-4 bg-dark-700 border border-dark-500 rounded-lg p-3"
                        >
                          <div className="flex-1">
                            <ThumbnailCard
                              image={imgA}
                              showAngle
                              showDate
                              showPending
                              showPreOp
                            />
                          </div>
                          <div className="flex flex-col items-center gap-1 flex-shrink-0">
                            <span className="text-warning text-sm font-bold">
                              {(pair.similarity * 100).toFixed(0)}%
                            </span>
                            <span className="text-gray-500 text-xs">相似度</span>
                            <button
                              onClick={() => handleMerge(imgA.id, imgB.id)}
                              className="mt-1 flex items-center gap-1 bg-warning/20 hover:bg-warning/30 text-warning text-xs px-2.5 py-1 rounded transition-colors"
                            >
                              <Merge size={12} />
                              合并
                            </button>
                          </div>
                          <div className="flex-1">
                            <ThumbnailCard
                              image={imgB}
                              showAngle
                              showDate
                              showPending
                              showPreOp
                            />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-gray-500 text-sm">
              <div className="text-center">
                <ImageIcon size={40} className="mx-auto mb-3 text-gray-600" />
                <p>选择左侧分组查看详情</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {pendingImages.length > 0 && (
        <div className="border-t border-dark-600 bg-dark-700">
          <button
            onClick={() => setPendingExpanded(!pendingExpanded)}
            className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-dark-600 transition-colors"
          >
            <div className="flex items-center gap-2">
              {pendingExpanded ? (
                <ChevronDown size={14} className="text-warning" />
              ) : (
                <ChevronRight size={14} className="text-warning" />
              )}
              <span className="text-sm font-bold text-warning">
                待处理图片
              </span>
              <span className="text-xs bg-danger/20 text-danger px-2 py-0.5 rounded-full">
                {pendingImages.length}
              </span>
            </div>
          </button>

          {pendingExpanded && (
            <div className="px-4 pb-3">
              <div className="flex flex-wrap gap-3">
                {pendingImages.map((img) => (
                  <div
                    key={img.id}
                    className="bg-dark-600 border border-dark-500 rounded-lg p-2 w-44"
                  >
                    <ThumbnailCard
                      image={img}
                      showAngle
                      showDate
                      showPending
                      showPreOp
                    />
                    <div className="mt-2 flex items-center justify-between">
                      {img.pendingReason && (
                        <span className="text-xs bg-warning/20 text-warning px-1.5 py-0.5 rounded truncate max-w-[100px]">
                          {img.pendingReason}
                        </span>
                      )}
                      <button
                        onClick={() => handleRestore(img.id)}
                        className="flex items-center gap-1 text-xs text-success hover:text-success/80 transition-colors ml-auto"
                      >
                        <RotateCcw size={11} />
                        恢复
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="border-t border-dark-600 bg-dark-700 px-4 py-3 flex items-center justify-between">
        <div className="text-xs text-gray-500">
          共 {images.length} 张图片 · {faceClusters.length} 个分组
          {pendingImages.length > 0 && ` · ${pendingImages.length} 张待处理`}
        </div>
        <button
          onClick={() => {
            setCurrentStep('compare')
            navigate('/compare')
          }}
          className="flex items-center gap-2 bg-accent hover:bg-accent/90 text-white text-sm font-bold px-5 py-2 rounded transition-colors"
        >
          进入对比生成
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  )
}
