import type { StepKey, StepInfo } from '@/types'

export const STEPS: StepInfo[] = [
  { key: 'import', label: '导入箱', path: '/import', icon: 'Inbox', description: '批量拖入照片文件夹' },
  { key: 'group', label: '智能分组', path: '/group', icon: 'Layers', description: 'AI 自动聚类与角度识别' },
  { key: 'verify', label: '病例核对', path: '/verify', icon: 'CheckSquare', description: '确认客户姓名与项目' },
  { key: 'compare', label: '对比生成', path: '/compare', icon: 'Columns2', description: '术前术后自动配对' },
  { key: 'sensitive', label: '敏感处理', path: '/sensitive', icon: 'ShieldCheck', description: '遮挡标注与授权记录' },
  { key: 'export', label: '导出中心', path: '/export', icon: 'Download', description: '按维度导出整理包' },
]

export function getStepIndex(key: StepKey): number {
  return STEPS.findIndex((s) => s.key === key)
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

export function formatDate(isoString?: string): string {
  if (!isoString) return '未知'
  const d = new Date(isoString)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

export function getAngleLabel(angle: string): string {
  const map: Record<string, string> = {
    front: '正面',
    left: '左侧',
    right: '右侧',
    local: '局部',
    unknown: '未知',
  }
  return map[angle] || angle
}

export function getAuthStatusLabel(status: string): string {
  const map: Record<string, string> = {
    authorized: '已授权',
    unauthorized: '未授权',
    restricted: '受限',
  }
  return map[status] || status
}

export function getMissingTypeLabel(type: string): string {
  const map: Record<string, string> = {
    'no-post-op': '缺术后照',
    'no-pre-op': '缺术前照',
    'no-front': '缺正面照',
    'no-local': '缺局部照',
  }
  return map[type] || type
}

export function getPriorityLabel(priority: string): string {
  const map: Record<string, string> = {
    high: '高',
    medium: '中',
    low: '低',
  }
  return map[priority] || priority
}
