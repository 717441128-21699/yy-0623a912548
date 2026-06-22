import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import { useStore } from '@/store/useStore'
import { STEPS, getStepIndex, formatFileSize } from '@/utils/helpers'
import { HardDrive, Database, Cpu } from 'lucide-react'

export default function Layout() {
  const currentStep = useStore((s) => s.currentStep)
  const images = useStore((s) => s.images)
  const isProcessing = useStore((s) => s.isProcessing)
  const processingProgress = useStore((s) => s.processingProgress)

  const stepInfo = STEPS[getStepIndex(currentStep)]
  const totalSize = images.reduce((acc, img) => acc + img.fileSize, 0)

  return (
    <div className="flex h-screen w-screen bg-dark-800 overflow-hidden">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-11 bg-dark-900 border-b border-dark-500 flex items-center justify-between px-4 shrink-0">
          <div className="flex items-center gap-3">
            <h2 className="text-sm font-semibold text-white font-mono">{stepInfo?.label}</h2>
            <span className="text-[10px] text-gray-500">— {stepInfo?.description}</span>
          </div>
          <div className="flex items-center gap-4 text-[11px] text-gray-500">
            <div className="flex items-center gap-1.5">
              <HardDrive size={12} />
              <span>{images.length} 张</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Database size={12} />
              <span>{formatFileSize(totalSize)}</span>
            </div>
            {isProcessing && (
              <div className="flex items-center gap-1.5 text-accent-light">
                <Cpu size={12} className="animate-spin" />
                <span>处理中 {processingProgress}%</span>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
