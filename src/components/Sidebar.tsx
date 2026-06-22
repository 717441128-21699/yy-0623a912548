import { useNavigate, useLocation } from 'react-router-dom'
import { useStore } from '@/store/useStore'
import { STEPS, getStepIndex } from '@/utils/helpers'
import type { StepKey } from '@/types'
import {
  Inbox,
  Layers,
  CheckSquare,
  Columns2,
  ShieldCheck,
  Download,
  Activity,
} from 'lucide-react'

const ICON_MAP: Record<string, React.ComponentType<{ size?: number | string; className?: string }>> = {
  Inbox,
  Layers,
  CheckSquare,
  Columns2,
  ShieldCheck,
  Download,
}

export default function Sidebar() {
  const navigate = useNavigate()
  const location = useLocation()
  const currentStep = useStore((s) => s.currentStep)
  const setCurrentStep = useStore((s) => s.setCurrentStep)
  const images = useStore((s) => s.images)
  const clientGroups = useStore((s) => s.clientGroups)
  const comparePairs = useStore((s) => s.comparePairs)

  const currentIdx = getStepIndex(currentStep)

  function handleStepClick(step: typeof STEPS[number]) {
    setCurrentStep(step.key as StepKey)
    navigate(step.path)
  }

  const stepStats: Record<string, string> = {
    import: `${images.length} 张`,
    group: `${useStore.getState().faceClusters.length} 组`,
    verify: `${clientGroups.filter((g) => g.clientName).length}/${clientGroups.length}`,
    compare: `${comparePairs.length} 对`,
    sensitive: `${images.filter((i) => i.authStatus === 'authorized').length}/${images.length}`,
    export: `${useStore.getState().missingItems.length} 项缺失`,
  }

  return (
    <div className="w-[220px] h-full bg-dark-900 border-r border-dark-500 flex flex-col shrink-0">
      <div className="px-4 py-4 border-b border-dark-500">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-accent rounded-md flex items-center justify-center">
            <Activity size={18} className="text-white" />
          </div>
          <div>
            <h1 className="text-sm font-semibold text-white font-mono leading-tight">ImagingSort</h1>
            <p className="text-[10px] text-gray-500 leading-tight">AI 影像整理助手</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 py-3 px-2 space-y-1 overflow-y-auto">
        {STEPS.map((step, idx) => {
          const Icon = ICON_MAP[step.icon]
          const isActive = location.pathname === step.path
          const isCompleted = idx < currentIdx
          const isCurrent = idx === currentIdx

          return (
            <button
              key={step.key}
              onClick={() => handleStepClick(step)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-left transition-all duration-150 group ${
                isActive
                  ? 'bg-accent/15 text-accent-light border border-accent/30'
                  : isCompleted
                  ? 'text-success/80 hover:bg-dark-600'
                  : 'text-gray-400 hover:bg-dark-700 hover:text-gray-200'
              }`}
            >
              <div className="relative shrink-0">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono font-bold ${
                    isActive
                      ? 'bg-accent text-white'
                      : isCompleted
                      ? 'bg-success/20 text-success'
                      : 'bg-dark-500 text-gray-500'
                  }`}
                >
                  {isCompleted ? '✓' : idx + 1}
                </div>
                {isCurrent && (
                  <div className="absolute -left-1 top-1/2 -translate-y-1/2 w-1 h-3 bg-accent rounded-full" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium truncate">{step.label}</span>
                  {Icon && (
                    <Icon
                      size={14}
                      className={`shrink-0 ${
                        isActive ? 'text-accent-light' : 'text-gray-600 group-hover:text-gray-400'
                      }`}
                    />
                  )}
                </div>
                <p className="text-[10px] text-gray-600 truncate mt-0.5">{step.description}</p>
              </div>
            </button>
          )
        })}
      </nav>

      <div className="px-3 py-3 border-t border-dark-500">
        <div className="text-[10px] text-gray-600 font-mono">
          STEP {currentIdx + 1}/6
        </div>
        <div className="mt-1.5 h-1 bg-dark-600 rounded-full overflow-hidden">
          <div
            className="h-full bg-accent rounded-full transition-all duration-500"
            style={{ width: `${((currentIdx + 1) / 6) * 100}%` }}
          />
        </div>
      </div>
    </div>
  )
}
