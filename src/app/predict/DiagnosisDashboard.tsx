'use client';

import { useState, useCallback, useEffect } from 'react';
import axios from 'axios';
import { Button } from '@/components/ui/button';

// ══════════════════════════════════════════════════════════════════════════════
// TYPES
// ══════════════════════════════════════════════════════════════════════════════
type MStatus = 'normal' | 'warning' | 'danger';

interface ReportSummary {
  total_teeth: number;
  healthy: number;
  cavities: number;
  needs_treatment: number;
}

interface IssueItem {
  issue_name: string;
  confidence: number;
  issue_bbox: [number, number, number, number];
  status: 'NEEDS_TREATMENT' | 'ALREADY_TREATED';
}

interface ToothAnalysis {
  tooth_number: string;
  tooth_bbox: [number, number, number, number];
  issues: IssueItem[];
}

interface LandmarkPoint {
  name: string;
  x: number;
  y: number;
}

interface CephAnalysis {
  landmarks: LandmarkPoint[];
  metrics: { SNA: number; SNB: number; ANB: number };
  conclusion: string;
  conclusion_detail: string;
}

interface LrcAnalysis {
  angles: { SNA: number; SNB: number; ANB: number };
  diagnosis: string;
}

interface CephAiAnalysis {
  skeletal_summary: string;
  sna_interpretation: string;
  snb_interpretation: string;
  anb_interpretation: string;
  clinical_implications: string[];
  treatment_plan: string[];
  severity: 'low' | 'medium' | 'high';
}

interface ToothDetail {
  tooth_number: string;
  disease_name: string;
  latin_name: string;
  treatment_method: string;
  estimated_duration: string;
  severity_percent: number;
  status: 'NEEDS_TREATMENT' | 'ALREADY_TREATED' | 'INFO';
}

interface FullReportResponse {
  summary: ReportSummary;
  panoramic_analysis: ToothAnalysis[];
  ceph_analysis: CephAnalysis | null;
  ceph_ai_analysis: CephAiAnalysis | null;
  consultation: {
    overall_assessment: string[];
    main_issues: { issue: string; detail: string; recommendation: string }[];
  };
  teeth_details: ToothDetail[];
}

// ══════════════════════════════════════════════════════════════════════════════
// CONSTANTS (Sử dụng 127.0.0.1 hoặc localhost tùy cấu hình CORS của bạn)
// ══════════════════════════════════════════════════════════════════════════════
const API_URL        = 'http://127.0.0.1:8000/api/v1/diagnosis/full-report';
const LRC_IMAGE_API  = 'http://127.0.0.1:8000/api/predict_analysis_image';
const LRC_DATA_API   = 'http://127.0.0.1:8000/api/predict_analysis_data';
const CEPH_AI_API    = 'http://127.0.0.1:8000/api/ceph_ai_analysis';


const CEPH_NORMS = {
  SNA: { label: '82 ± 2°', min: 80, max: 84, display: 'SNA' },
  SNB: { label: '80 ± 2°', min: 78, max: 82, display: 'SNB' },
  ANB: { label: '2 ± 2°',  min: 0,  max: 4,  display: 'ANB' },
} as const;

// ══════════════════════════════════════════════════════════════════════════════
// HELPERS
// ══════════════════════════════════════════════════════════════════════════════
const mStatusColor = (s: MStatus) => s === 'normal' ? '#10B981' : s === 'warning' ? '#F59E0B' : '#EF4444';
const mStatusBg = (s: MStatus) => s === 'normal' ? '#F0FDF4' : s === 'warning' ? '#FFFBEB' : '#FEF2F2';
const mStatusLabel = (s: MStatus) => s === 'normal' ? 'Bình thường' : s === 'warning' ? 'Chú ý' : 'Bất thường';

function getLrcConclusion(diagnosis: string, anb: number) {
  if (diagnosis === 'Hô') return {
    conclusion: 'Khớp cắn Loại II (Class II) — Hô',
    conclusion_detail: `ANB = ${anb.toFixed(2)}° > 4° — Xương hàm trên nhô ra trước`,
  };
  if (diagnosis === 'Móm') return {
    conclusion: 'Khớp cắn Loại III (Class III) — Móm',
    conclusion_detail: `ANB = ${anb.toFixed(2)}° < 0° — Xương hàm dưới nhô ra trước`,
  };
  return { conclusion: 'Khớp cắn Loại I (Class I)', conclusion_detail: `ANB = ${anb.toFixed(2)}° — Bình thường` };
}

function classifyMetric(key: keyof typeof CEPH_NORMS, value: number): MStatus {
  const { min, max } = CEPH_NORMS[key];
  if (value >= min && value <= max) return 'normal';
  return (value < min - 2 || value > max + 2) ? 'danger' : 'warning';
}

function ToothCard({ tooth }: { tooth: ToothDetail }) {
  return (
    <div className="bg-red-50/30 border border-red-100 rounded-2xl p-5 flex flex-col gap-3 relative overflow-hidden">
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
            <ToothIcon size={18} color="#EF4444" />
          </div>
          <div>
            <p className="text-[15px] font-bold text-gray-800">Răng {tooth.tooth_number}</p>
            <p className="text-[11px] text-gray-400 italic">{tooth.latin_name}</p>
          </div>
        </div>
        <span className="bg-orange-400 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase">Trung bình</span>
      </div>
      <p className="text-[13px] font-semibold text-gray-700">{tooth.disease_name}</p>
      <div className="bg-white border border-red-50 rounded-xl px-4 py-2.5">
        <p className="text-[12px] font-bold text-red-600 leading-snug">{tooth.treatment_method}</p>
      </div>
      <div className="flex items-center gap-2 text-[11px] text-gray-400 font-medium">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
        {tooth.estimated_duration}
      </div>
      <div className="space-y-1.5 mt-1">
        <div className="flex justify-between text-[10px] font-bold">
           <span className="text-gray-400 uppercase">Mức độ nghiêm trọng</span>
           <span className="text-red-500">{tooth.severity_percent}%</span>
        </div>
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <div className="h-full bg-red-500 rounded-full" style={{ width: `${tooth.severity_percent}%` }} />
        </div>
      </div>
    </div>
  );
}

function CephAiCard({ analysis, lrcData }: { analysis: CephAiAnalysis; lrcData: LrcAnalysis | null }) {
  const statusColor = analysis.severity === 'high' ? '#EF4444' : '#F59E0B';
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <BlockHeader icon={<span className="text-white">★</span>} title="Phân tích Cephalometric AI chuyên sâu" 
        right={<span className="text-[10px] font-bold bg-white/20 text-white px-3 py-1 rounded-full">Mức độ: Nghiêm trọng</span>} />
      
      <div className="p-6 space-y-6">
        {/* Tóm tắt */}
        <div className="bg-teal-50/30 border border-teal-100 rounded-2xl p-5">
           <p className="text-[10px] font-bold text-teal-600 uppercase mb-1">Tóm tắt</p>
           <p className="text-[14px] font-bold text-gray-800 leading-relaxed">{analysis.skeletal_summary}</p>
        </div>

        {/* 3 Metrics Boxes */}
        <div className="grid grid-cols-3 gap-5">
          <div className="bg-blue-50/50 border border-blue-100 rounded-2xl p-4">
             <div className="flex items-center gap-2 mb-2">
                <span className="bg-blue-600 text-white text-[10px] font-black px-2 py-0.5 rounded">SNA</span>
                <span className="text-[11px] font-bold text-blue-700 uppercase">Vị trí hàm trên</span>
             </div>
             <p className="text-[12px] text-gray-600 leading-relaxed">{analysis.sna_interpretation}</p>
          </div>
          <div className="bg-purple-50/50 border border-purple-100 rounded-2xl p-4">
             <div className="flex items-center gap-2 mb-2">
                <span className="bg-purple-600 text-white text-[10px] font-black px-2 py-0.5 rounded">SNB</span>
                <span className="text-[11px] font-bold text-purple-700 uppercase">Vị trí hàm dưới</span>
             </div>
             <p className="text-[12px] text-gray-600 leading-relaxed">{analysis.snb_interpretation}</p>
          </div>
          <div className="bg-amber-50/50 border border-amber-100 rounded-2xl p-4">
             <div className="flex items-center gap-2 mb-2">
                <span className="bg-amber-500 text-white text-[10px] font-black px-2 py-0.5 rounded">ANB</span>
                <span className="text-[11px] font-bold text-amber-700 uppercase">Quan hệ Sagittal</span>
             </div>
             <p className="text-[12px] text-gray-600 leading-relaxed">{analysis.anb_interpretation}</p>
          </div>
        </div>

        {/* Hậu quả & Kế hoạch */}
        <div className="grid grid-cols-2 gap-10 pt-4 border-t border-gray-50">
           <div>
              <p className="text-[11px] font-bold text-orange-600 uppercase mb-4">Hậu quả lâm sàng</p>
              <ul className="space-y-3">
                 {analysis.clinical_implications.map((item, i) => (
                   <li key={i} className="flex gap-3 text-[13px] text-gray-600">
                     <span className="text-orange-500 mt-1">•</span> {item}
                   </li>
                 ))}
              </ul>
           </div>
           <div>
              <p className="text-[11px] font-bold text-teal-600 uppercase mb-4">Kế hoạch điều trị đề xuất</p>
              <div className="space-y-3">
                 {analysis.treatment_plan.map((item, i) => (
                   <div key={i} className="flex gap-3 items-center">
                     <span className="w-6 h-6 rounded-full bg-teal-500 text-white text-[10px] font-bold flex items-center justify-center shrink-0">{i+1}</span>
                     <p className="text-[13px] text-gray-700 font-medium">{item}</p>
                   </div>
                 ))}
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// ICONS & UI SUB-COMPONENTS
// ══════════════════════════════════════════════════════════════════════════════
function ToothIcon({ size = 20, color = 'currentColor' }: any) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill={color}><path d="M12 2C9 2 6 4.5 6 8c0 2.5 1 3.8 1.8 5.2C8.5 14.7 8.8 16 9 17.5c.2 1.2.8 2.5 2 2.5h2c1.2 0 1.8-1.3 2-2.5.2-1.5.5-2.8 1.2-4.3C17 11.8 18 10.5 18 8c0-3.5-3-6-6-6z" /></svg>;
}
function BrainIcon({ size = 16, color = 'white' }: any) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8"><path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96-.46 2.5 2.5 0 0 1-1.87-3.73A3 3 0 0 1 5 12a3 3 0 0 1 .64-1.87 2.5 2.5 0 0 1 1.87-3.73A2.5 2.5 0 0 1 9.5 2Z" /><path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96-.46 2.5 2.5 0 0 0 1.87-3.73A3 3 0 0 0 19 12a3 3 0 0 0-.64-1.87 2.5 2.5 0 0 0-1.87-3.73A2.5 2.5 0 0 0 14.5 2Z" /></svg>;
}

function BlockHeader({ icon, title, right }: any) {
  return (
    <div className="flex items-center gap-2.5 px-5 py-3 shrink-0" style={{ background: 'linear-gradient(135deg, #0D9488 0%, #14B8A6 100%)' }}>
      {icon}
      <span className="text-[13px] font-bold text-white uppercase tracking-wide flex-1">{title}</span>
      {right}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// MAIN DASHBOARD COMPONENT
// ══════════════════════════════════════════════════════════════════════════════
export default function DiagnosisDashboard({ onBack, uploadedImages }: any) {
  const [data, setData] = useState<FullReportResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lrcImageUrl, setLrcImageUrl] = useState<string | null>(null);
  const [lrcData, setLrcData] = useState<LrcAnalysis | null>(null);
  const [cephAiAnalysis, setCephAiAnalysis] = useState<CephAiAnalysis | null>(null);
  const [zoom, setZoom] = useState(1);
  const [panoramicNatural, setPanoramicNatural] = useState({ w: 1, h: 1 });
const [cephAi, setCephAi] = useState<CephAiAnalysis | null>(null);
  const runAnalysis = useCallback(async () => {
    const panoramicFile = uploadedImages?.['panorama']?.file;
    const cephFile = uploadedImages?.['lateral-skull']?.file;

    if (!panoramicFile) return;
    setLoading(true);
    setError(null);

    try {
      // 1. Full Report API
      const form = new FormData();
      form.append('panoramic_file', panoramicFile);
      if (cephFile) form.append('ceph_file', cephFile);
      
      const res = await axios.post<FullReportResponse>(`${API_URL}?fdi_conf=0.4&cv_conf=0.3`, form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setData(res.data);

      // 2. Cephalometric AI APIs (Nếu có file)
      if (cephFile) {
        const cephForm = new FormData();
        cephForm.append('file', cephFile);

        const [imgRes, dataRes, aiRes] = await Promise.all([
          axios.post(LRC_IMAGE_API, cephForm, { responseType: 'blob' }),
          axios.post<LrcAnalysis>(LRC_DATA_API, cephForm),
          axios.post<CephAiAnalysis>(CEPH_AI_API, cephForm),
        ]);

        setLrcImageUrl(URL.createObjectURL(imgRes.data));
        setLrcData(dataRes.data);
        setCephAiAnalysis(aiRes.data);
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || "Lỗi kết nối máy chủ AI");
    } finally {
      setLoading(false);
    }
  }, [uploadedImages]);

  useEffect(() => {
    runAnalysis();
    return () => { if (lrcImageUrl) URL.revokeObjectURL(lrcImageUrl); };
  }, [runAnalysis]);

  if (loading) return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-md text-white">
      <div className="flex flex-col items-center gap-4 bg-white p-10 rounded-2xl">
        <div className="w-12 h-12 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-800 font-bold">AI Đang phân tích dữ liệu...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F3F4F6] pb-16 font-['Sora']">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=DM+Mono&display=swap');`}</style>
      
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-8 py-4 flex justify-between items-center sticky top-0 z-40">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={onBack} className="text-teal-700 font-bold italic">← QUAY LẠI</Button>
          <div>
            <h2 className="text-lg font-extrabold text-gray-800 uppercase">Hồ sơ: Nguyễn Văn An</h2>
            <p className="text-xs text-gray-400">Chẩn đoán đa phương thức AI</p>
          </div>
        </div>
        <div className="flex gap-4">
           <div className="text-right"><p className="text-[10px] text-gray-400">Trạng thái</p><Badge className="bg-emerald-500">ĐÃ PHÂN TÍCH</Badge></div>
        </div>
      </div>

      <main className="max-w-[1360px] mx-auto p-6 space-y-6">
        
        {/* Row 1: Summary Cards */}
        <div className="grid grid-cols-4 gap-4">
          <SummaryBox label="Tổng răng" value={data?.summary.total_teeth || 0} sub="Phát hiện FDI" color="#64748b" />
          <SummaryBox label="Khỏe mạnh" value={data?.summary.healthy || 0} sub="Bình thường" color="#10b981" />
          <SummaryBox label="Sâu răng" value={data?.summary.cavities || 0} sub="Cần hàn" color="#f59e0b" />
          <SummaryBox label="Cần xử lý" value={data?.summary.needs_treatment || 0} sub="Ưu tiên cao" color="#ef4444" />
        </div>


        {/* Row 2: X-Ray Viewers */}
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-8 bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100">
            <BlockHeader icon={<ToothIcon size={16} color="white" />} title="Panoramic X-Ray Visualizer" />
            <div className="relative bg-black aspect-[16/7] overflow-hidden flex items-center justify-center">
              <div className="transition-transform duration-300" style={{ transform: `scale(${zoom})` }}>
                {uploadedImages?.panorama && (
                  <div className="relative">
                    <img 
                        src={uploadedImages.panorama.preview} 
                        className="max-w-full" 
                        onLoad={(e: any) => setPanoramicNatural({ w: e.target.naturalWidth, h: e.target.naturalHeight })}
                    />
                    {/* Vẽ Bounding Box nếu có dữ liệu */}
                    {data?.panoramic_analysis.map((t, i) => (
                      <div key={i} className="absolute border border-red-500 bg-red-500/10" style={{
                        left: `${(t.tooth_bbox[0]/panoramicNatural.w)*100}%`,
                        top: `${(t.tooth_bbox[1]/panoramicNatural.h)*100}%`,
                        width: `${((t.tooth_bbox[2]-t.tooth_bbox[0])/panoramicNatural.w)*100}%`,
                        height: `${((t.tooth_bbox[3]-t.tooth_bbox[1])/panoramicNatural.h)*100}%`,
                      }}>
                        <span className="absolute -top-4 left-0 text-[8px] bg-red-500 text-white px-1 font-bold">{t.tooth_number}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="p-3 bg-gray-50 border-t flex justify-between">
                <div className="flex gap-2">
                    {['Detect FDI', 'Segmentation', 'Pathology'].map(b => <Button key={b} variant="outline" size="sm" className="text-[10px] h-7">{b}</Button>)}
                </div>
                <div className="flex gap-2 items-center">
                    <Button size="sm" variant="ghost" onClick={() => setZoom(z => z + 0.2)}>+</Button>
                    <span className="text-[10px] font-mono">{Math.round(zoom*100)}%</span>
                    <Button size="sm" variant="ghost" onClick={() => setZoom(z => Math.max(0.5, z - 0.2))}>-</Button>
                </div>
            </div>
          </div>

          <div className="col-span-4 space-y-4">
             <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm h-1/2">
                <p className="text-xs font-bold text-gray-400 mb-2 uppercase">Mặt nhai hàm trên</p>
                <img src={uploadedImages?.['upper-jaw']?.preview} className="w-full h-40 object-cover rounded-lg bg-slate-100" />
             </div>
             <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm h-1/2">
                <p className="text-xs font-bold text-gray-400 mb-2 uppercase">Mặt nhai hàm dưới</p>
                <img src={uploadedImages?.['lower-jaw']?.preview} className="w-full h-40 object-cover rounded-lg bg-slate-100" />
             </div>
          </div>
        </div>
 {/* PHẦN 1: TƯ VẤN SỨC KHỎE RĂNG MIỆNG (Giống ảnh 1) */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <BlockHeader icon={<BrainIcon />} title="Tư vấn sức khỏe răng miệng" right={<span className="text-[10px] font-bold bg-white/20 text-white px-3 py-1 rounded-full">AI-Powered</span>} />
          <div className="p-8 grid grid-cols-12 gap-10">
            <div className="col-span-5 border-r border-gray-50 pr-10">
              <p className="text-[11px] font-bold text-teal-600 uppercase mb-4">Đánh giá tổng thể</p>
              <ul className="space-y-4">
                {data?.consultation.overall_assessment.map((item, i) => (
                  <li key={i} className="flex gap-3 text-[13px] text-gray-600 leading-relaxed">
                    <span className="text-teal-400 font-bold mt-1">•</span> {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="col-span-7">
               <p className="text-[11px] font-bold text-red-600 uppercase mb-4">Vấn đề chính</p>
               <div className="space-y-6">
                  {data?.consultation.main_issues.map((item, i) => (
                    <div key={i} className="space-y-2">
                       <p className="text-[14px] font-bold text-gray-800 flex gap-2">
                         <span className="text-red-400 mt-1">•</span> {item.issue}
                       </p>
                       <p className="text-[12px] text-gray-500 pl-4">{item.detail}</p>
                       <div className="ml-4 bg-red-50/50 border border-red-100 rounded-xl p-4">
                          <p className="text-[12px] font-bold text-red-700 leading-relaxed">{item.recommendation}</p>
                       </div>
                    </div>
                  ))}
               </div>
            </div>
          </div>
        </div>

        {/* PHẦN 2: CHI TIẾT PHÂN TÍCH TỪNG RĂNG (Giống ảnh 2) */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <BlockHeader icon={<span className="text-white">⚠</span>} title="Chi tiết phân tích từng răng" 
            right={<span className="text-[10px] font-bold bg-white/20 text-white px-3 py-1 rounded-full">{data?.teeth_details.length} cần điều trị</span>} />
          <div className="p-6 grid grid-cols-3 gap-5">
             {data?.teeth_details.map((tooth, i) => <ToothCard key={i} tooth={tooth} />)}
          </div>
        </div>
        {/* Row 3: Cephalometric Section */}
        <div className="grid grid-cols-2 gap-6">
           <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <BlockHeader icon={<BrainIcon />} title="Cephalometric X-Ray Analysis" />
              <div className="bg-slate-900 aspect-square relative flex items-center justify-center">
                 {lrcImageUrl ? <img src={lrcImageUrl} className="w-full h-full object-contain" /> : <p className="text-slate-500 italic">Đang chờ dữ liệu...</p>}
              </div>
           </div>

           <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
              <BlockHeader icon={<BrainIcon />} title="Kết quả đo Cephalometric" />
              <div className="p-6 flex-1 space-y-6 overflow-y-auto">
                 {lrcData && (
                    <>
                      <div className="p-4 rounded-xl bg-teal-50 border border-teal-100">
                         <p className="text-[10px] font-bold text-teal-600 uppercase mb-1">Chẩn đoán khớp cắn</p>
                         <p className="text-lg font-extrabold text-slate-800">{getLrcConclusion(lrcData.diagnosis, lrcData.angles.ANB).conclusion}</p>
                         <p className="text-xs text-slate-500 italic">{getLrcConclusion(lrcData.diagnosis, lrcData.angles.ANB).conclusion_detail}</p>
                      </div>
                      <table className="w-full text-sm">
                         <thead>
                            <tr className="text-left text-gray-400 text-[10px] uppercase border-b">
                               <th className="pb-2">Chỉ số</th><th className="pb-2">Giá trị</th><th className="pb-2">Chuẩn</th><th className="pb-2 text-right">Trạng thái</th>
                            </tr>
                         </thead>
                         <tbody className="font-mono">
                            {(Object.keys(CEPH_NORMS) as Array<keyof typeof CEPH_NORMS>).map(k => (
                               <tr key={k} className="border-b last:border-0">
                                  <td className="py-3 font-bold">{k}</td>
                                  <td className="py-3 text-teal-600">{lrcData.angles[k].toFixed(2)}°</td>
                                  <td className="py-3 text-gray-400 text-xs">{CEPH_NORMS[k].label}</td>
                                  <td className="py-3 text-right">
                                     <span className="text-[10px] px-2 py-0.5 rounded-full font-bold" style={{ background: mStatusBg(classifyMetric(k, lrcData.angles[k])), color: mStatusColor(classifyMetric(k, lrcData.angles[k])) }}>
                                        {mStatusLabel(classifyMetric(k, lrcData.angles[k]))}
                                     </span>
                                  </td>
                               </tr>
                            ))}
                         </tbody>
                      </table>
                    </>
                 )}
              </div>
           </div>
        </div>

 {cephAiAnalysis && <CephAiCard analysis={cephAiAnalysis} lrcData={lrcData} />}
      </main>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// SMALL SUB-COMPONENTS
// ══════════════════════════════════════════════════════════════════════════════
function SummaryBox({ label, value, sub, color }: any) {
  return (
    <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
      <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">{label}</p>
      <div className="flex items-baseline gap-2">
         <span className="text-3xl font-black font-mono" style={{ color }}>{value}</span>
         <span className="text-[10px] text-gray-400 font-medium">{sub}</span>
      </div>
    </div>
  );
}

function Badge({ children, className }: any) {
  return <span className={`px-2 py-0.5 rounded text-[10px] font-bold text-white ${className}`}>{children}</span>;
}

function SparklesIcon({ size }: any) {
    return <svg width={size} height={size} viewBox="0 0 24 24" fill="white"><path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z"/></svg>;
}