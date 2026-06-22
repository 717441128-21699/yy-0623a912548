import React, { useState, useMemo } from 'react';
import { useStore } from '@/store/useStore';
import ThumbnailCard from '@/components/ThumbnailCard';
import { getAngleLabel, getMissingTypeLabel, getPriorityLabel, formatFileSize } from '@/utils/helpers';
import type { MissingItem } from '@/types';
import {
  Download,
  Filter,
  FileArchive,
  FileText,
  FileSpreadsheet,
  Eye,
  Printer,
  AlertTriangle,
  Users,
  Image,
  ClipboardList,
  Search,
  Calendar,
  ChevronDown,
} from 'lucide-react';

type ExportFormat = 'zip' | 'pdf' | 'csv';

const ExportPage: React.FC = () => {
  const {
    images,
    clientGroups,
    comparePairs,
    missingItems,
    generateMissingItems,
    setMissingItems,
  } = useStore();

  const [selectedDoctors, setSelectedDoctors] = useState<string[]>([]);
  const [selectedProjects, setSelectedProjects] = useState<string[]>([]);
  const [dateStart, setDateStart] = useState('');
  const [dateEnd, setDateEnd] = useState('');
  const [exportFormat, setExportFormat] = useState<ExportFormat>('zip');
  const [showPreview, setShowPreview] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [doctorDropdownOpen, setDoctorDropdownOpen] = useState(false);
  const [projectDropdownOpen, setProjectDropdownOpen] = useState(false);

  const uniqueDoctors = useMemo(() => {
    const doctors = new Set<string>();
    clientGroups.forEach((g) => {
      if (g.doctorName) doctors.add(g.doctorName);
    });
    return Array.from(doctors);
  }, [clientGroups]);

  const uniqueProjects = useMemo(() => {
    const projects = new Set<string>();
    clientGroups.forEach((g) => {
      if (g.projectName) projects.add(g.projectName);
    });
    return Array.from(projects);
  }, [clientGroups]);

  const filteredImages = useMemo(() => {
    return images.filter((img) => {
      const group = clientGroups.find((g) => g.id === img.groupId);
      if (!group) return false;
      if (selectedDoctors.length > 0 && !selectedDoctors.includes(group.doctorName)) return false;
      if (selectedProjects.length > 0 && !selectedProjects.includes(group.projectName)) return false;
      if (dateStart) {
        const imgDate = img.exifDate ? new Date(img.exifDate) : null;
        const start = new Date(dateStart);
        if (imgDate && imgDate < start) return false;
      }
      if (dateEnd) {
        const imgDate = img.exifDate ? new Date(img.exifDate) : null;
        const end = new Date(dateEnd);
        end.setHours(23, 59, 59, 999);
        if (imgDate && imgDate > end) return false;
      }
      return true;
    });
  }, [images, clientGroups, selectedDoctors, selectedProjects, dateStart, dateEnd]);

  const filteredGroupIds = useMemo(() => {
    return new Set(filteredImages.map((img) => img.groupId).filter(Boolean));
  }, [filteredImages]);

  const filteredClientGroups = useMemo(() => {
    return clientGroups.filter((g) => filteredGroupIds.has(g.id));
  }, [clientGroups, filteredGroupIds]);

  const toggleDoctor = (doctor: string) => {
    setSelectedDoctors((prev) =>
      prev.includes(doctor) ? prev.filter((d) => d !== doctor) : [...prev, doctor]
    );
  };

  const toggleProject = (project: string) => {
    setSelectedProjects((prev) =>
      prev.includes(project) ? prev.filter((p) => p !== project) : [...prev, project]
    );
  };

  const handlePreview = () => {
    setShowPreview(true);
  };

  const handleExport = () => {
    if (filteredImages.length === 0) return;
    setExporting(true);
    setExportProgress(0);
    const interval = setInterval(() => {
      setExportProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setExporting(false);
          return 100;
        }
        return prev + Math.random() * 8 + 2;
      });
    }, 150);
  };

  const handleGenerateMissing = () => {
    generateMissingItems();
  };

  const handlePrint = () => {
    window.alert('打印功能已触发，即将发送至打印机');
  };

  const formatIcon = (fmt: ExportFormat) => {
    switch (fmt) {
      case 'zip':
        return <FileArchive className="w-4 h-4" />;
      case 'pdf':
        return <FileText className="w-4 h-4" />;
      case 'csv':
        return <FileSpreadsheet className="w-4 h-4" />;
    }
  };

  const priorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'text-danger';
      case 'medium':
        return 'text-warning';
      case 'low':
        return 'text-dark-400';
      default:
        return 'text-dark-400';
    }
  };

  const priorityBg = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-danger/20 text-danger';
      case 'medium':
        return 'bg-warning/20 text-warning';
      case 'low':
        return 'bg-dark-600 text-dark-400';
      default:
        return 'bg-dark-600 text-dark-400';
    }
  };

  return (
    <div className="h-full flex flex-col bg-dark-800 text-gray-200 font-mono">
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Export Configuration */}
        <div className="w-72 min-w-[288px] bg-dark-700 border-r border-dark-600 flex flex-col overflow-y-auto">
          <div className="p-4 border-b border-dark-600">
            <div className="flex items-center gap-2 text-accent font-semibold text-sm tracking-wider uppercase mb-1">
              <Download className="w-4 h-4" />
              <span>导出配置</span>
            </div>
            <p className="text-dark-400 text-xs">配置筛选条件与导出选项</p>
          </div>

          {/* Doctor Filter */}
          <div className="p-4 border-b border-dark-600">
            <label className="text-xs text-dark-400 uppercase tracking-wider mb-2 block">
              <Users className="w-3 h-3 inline mr-1" />
              医生筛选
            </label>
            <div className="relative">
              <button
                onClick={() => setDoctorDropdownOpen(!doctorDropdownOpen)}
                className="w-full bg-dark-600 border border-dark-500 rounded px-3 py-2 text-left text-xs flex items-center justify-between hover:border-accent/50 transition-colors"
              >
                <span className="truncate">
                  {selectedDoctors.length === 0
                    ? '全部医生'
                    : `已选 ${selectedDoctors.length} 位医生`}
                </span>
                <ChevronDown className="w-3 h-3 text-dark-400" />
              </button>
              {doctorDropdownOpen && (
                <div className="absolute z-10 mt-1 w-full bg-dark-600 border border-dark-500 rounded shadow-lg max-h-48 overflow-y-auto">
                  {uniqueDoctors.map((doctor) => (
                    <label
                      key={doctor}
                      className="flex items-center gap-2 px-3 py-2 text-xs hover:bg-dark-500 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedDoctors.includes(doctor)}
                        onChange={() => toggleDoctor(doctor)}
                        className="accent-accent"
                      />
                      <span>{doctor}</span>
                    </label>
                  ))}
                  {uniqueDoctors.length === 0 && (
                    <div className="px-3 py-2 text-xs text-dark-400">无可用医生</div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Project Filter */}
          <div className="p-4 border-b border-dark-600">
            <label className="text-xs text-dark-400 uppercase tracking-wider mb-2 block">
              <Filter className="w-3 h-3 inline mr-1" />
              项目筛选
            </label>
            <div className="relative">
              <button
                onClick={() => setProjectDropdownOpen(!projectDropdownOpen)}
                className="w-full bg-dark-600 border border-dark-500 rounded px-3 py-2 text-left text-xs flex items-center justify-between hover:border-accent/50 transition-colors"
              >
                <span className="truncate">
                  {selectedProjects.length === 0
                    ? '全部项目'
                    : `已选 ${selectedProjects.length} 个项目`}
                </span>
                <ChevronDown className="w-3 h-3 text-dark-400" />
              </button>
              {projectDropdownOpen && (
                <div className="absolute z-10 mt-1 w-full bg-dark-600 border border-dark-500 rounded shadow-lg max-h-48 overflow-y-auto">
                  {uniqueProjects.map((project) => (
                    <label
                      key={project}
                      className="flex items-center gap-2 px-3 py-2 text-xs hover:bg-dark-500 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedProjects.includes(project)}
                        onChange={() => toggleProject(project)}
                        className="accent-accent"
                      />
                      <span>{project}</span>
                    </label>
                  ))}
                  {uniqueProjects.length === 0 && (
                    <div className="px-3 py-2 text-xs text-dark-400">无可用项目</div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Date Range */}
          <div className="p-4 border-b border-dark-600">
            <label className="text-xs text-dark-400 uppercase tracking-wider mb-2 block">
              <Calendar className="w-3 h-3 inline mr-1" />
              日期范围
            </label>
            <div className="space-y-2">
              <input
                type="date"
                value={dateStart}
                onChange={(e) => setDateStart(e.target.value)}
                className="w-full bg-dark-600 border border-dark-500 rounded px-3 py-2 text-xs text-gray-200 hover:border-accent/50 focus:outline-none focus:border-accent transition-colors"
                placeholder="开始日期"
              />
              <input
                type="date"
                value={dateEnd}
                onChange={(e) => setDateEnd(e.target.value)}
                className="w-full bg-dark-600 border border-dark-500 rounded px-3 py-2 text-xs text-gray-200 hover:border-accent/50 focus:outline-none focus:border-accent transition-colors"
                placeholder="结束日期"
              />
            </div>
          </div>

          {/* Export Format */}
          <div className="p-4 border-b border-dark-600">
            <label className="text-xs text-dark-400 uppercase tracking-wider mb-2 block">
              导出格式
            </label>
            <div className="flex gap-1">
              {(['zip', 'pdf', 'csv'] as ExportFormat[]).map((fmt) => (
                <button
                  key={fmt}
                  onClick={() => setExportFormat(fmt)}
                  className={`flex-1 flex items-center justify-center gap-1 py-2 rounded text-xs uppercase font-semibold transition-colors ${
                    exportFormat === fmt
                      ? 'bg-accent text-dark-800'
                      : 'bg-dark-600 text-dark-400 hover:text-gray-200'
                  }`}
                >
                  {formatIcon(fmt)}
                  {fmt}
                </button>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="p-4 space-y-3">
            <button
              onClick={handlePreview}
              className="w-full flex items-center justify-center gap-2 bg-dark-600 border border-dark-500 text-gray-200 rounded py-2.5 text-xs font-semibold uppercase tracking-wider hover:border-accent/50 hover:text-accent transition-colors"
            >
              <Eye className="w-4 h-4" />
              预览导出内容
            </button>
            <button
              onClick={handleExport}
              disabled={exporting || filteredImages.length === 0}
              className="w-full flex items-center justify-center gap-2 bg-accent text-dark-800 rounded py-2.5 text-xs font-semibold uppercase tracking-wider hover:bg-accent/90 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <Download className="w-4 h-4" />
              开始导出
            </button>
            {exporting && (
              <div className="space-y-1">
                <div className="w-full bg-dark-600 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-accent h-full rounded-full transition-all duration-150"
                    style={{ width: `${Math.min(exportProgress, 100)}%` }}
                  />
                </div>
                <p className="text-xs text-dark-400 text-center">
                  {Math.min(Math.round(exportProgress), 100)}%
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Center/Right - Preview Grid */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Stats Summary */}
          <div className="flex items-center gap-4 px-6 py-3 bg-dark-700 border-b border-dark-600">
            <div className="flex items-center gap-2 text-xs">
              <Image className="w-3.5 h-3.5 text-accent" />
              <span className="text-dark-400">影像数:</span>
              <span className="text-gray-100 font-semibold">{filteredImages.length}</span>
            </div>
            <div className="w-px h-4 bg-dark-500" />
            <div className="flex items-center gap-2 text-xs">
              <Users className="w-3.5 h-3.5 text-accent" />
              <span className="text-dark-400">客户组:</span>
              <span className="text-gray-100 font-semibold">{filteredClientGroups.length}</span>
            </div>
            <div className="w-px h-4 bg-dark-500" />
            <div className="flex items-center gap-2 text-xs">
              <AlertTriangle className="w-3.5 h-3.5 text-warning" />
              <span className="text-dark-400">缺失项:</span>
              <span className="text-warning font-semibold">{missingItems.length}</span>
            </div>
          </div>

          {/* Preview Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {!showPreview ? (
              <div className="flex flex-col items-center justify-center h-full text-dark-400">
                <Search className="w-12 h-12 mb-4 opacity-30" />
                <p className="text-sm">点击「预览导出内容」查看筛选结果</p>
                <p className="text-xs mt-1">
                  当前筛选条件匹配 {filteredImages.length} 张影像
                </p>
              </div>
            ) : filteredImages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-dark-400">
                <Filter className="w-12 h-12 mb-4 opacity-30" />
                <p className="text-sm">未找到匹配的影像</p>
                <p className="text-xs mt-1">请调整筛选条件后重试</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredImages.map((img) => (
                  <ThumbnailCard
                    key={img.id}
                    image={img}
                    showAngle={true}
                    showAuth={true}
                    showPreOp={true}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Section - Missing Checklist */}
      <div className="border-t border-dark-600 bg-dark-700">
        <div className="flex items-center justify-between px-6 py-3 border-b border-dark-600">
          <div className="flex items-center gap-2 text-sm">
            <ClipboardList className="w-4 h-4 text-warning" />
            <span className="font-semibold text-gray-100">缺失清单</span>
            {missingItems.length > 0 && (
              <span className="bg-warning/20 text-warning text-xs px-2 py-0.5 rounded-full">
                {missingItems.length}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleGenerateMissing}
              className="flex items-center gap-1.5 bg-warning/20 text-warning border border-warning/30 rounded px-3 py-1.5 text-xs font-semibold hover:bg-warning/30 transition-colors"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              生成缺失清单
            </button>
            <button
              onClick={handlePrint}
              disabled={missingItems.length === 0}
              className="flex items-center gap-1.5 bg-dark-600 text-gray-300 border border-dark-500 rounded px-3 py-1.5 text-xs font-semibold hover:border-accent/50 hover:text-accent disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              打印清单
            </button>
          </div>
        </div>

        <div className="overflow-y-auto max-h-64">
          {missingItems.length === 0 ? (
            <div className="flex items-center justify-center py-8 text-dark-400 text-xs">
              暂无缺失项 — 点击「生成缺失清单」分析缺失数据
            </div>
          ) : (
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-dark-600 text-dark-400 uppercase tracking-wider">
                  <th className="text-left px-4 py-2.5 font-semibold">客户姓名</th>
                  <th className="text-left px-4 py-2.5 font-semibold">项目名称</th>
                  <th className="text-left px-4 py-2.5 font-semibold">缺失类型</th>
                  <th className="text-left px-4 py-2.5 font-semibold">优先级</th>
                  <th className="text-left px-4 py-2.5 font-semibold">备注</th>
                </tr>
              </thead>
              <tbody>
                {missingItems.map((item: MissingItem, idx: number) => (
                  <tr
                    key={item.id ?? idx}
                    className="border-t border-dark-600 hover:bg-dark-600/50 transition-colors"
                  >
                    <td className="px-4 py-2.5 text-gray-200">{item.clientName}</td>
                    <td className="px-4 py-2.5 text-gray-300">{item.projectName}</td>
                    <td className="px-4 py-2.5 text-gray-300">
                      {getMissingTypeLabel(item.missingType)}
                    </td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold ${priorityBg(item.priority)}`}
                      >
                        {getPriorityLabel(item.priority)}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-dark-400">{item.note || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExportPage;
