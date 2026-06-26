
// 'use client';

// import React, { useState, useRef, Suspense } from 'react';
// import { useRouter } from 'next/navigation';
// import Header from '@/components/layout/Header';
// import Footer from '@/components/layout/Footer';
// import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
// import { Button } from '@/components/ui/button';
// import { LoadingOverlay } from '@/components/shared/LoadingOverlay';
// import { toast } from 'sonner';
// import { useForm } from 'react-hook-form';
// import { zodResolver } from '@hookform/resolvers/zod';
// import { dentalUploadSchema, DentalUploadData } from './validation';
// import { Upload, CheckCircle2, Image as ImageIcon, Sparkles } from 'lucide-react';
// import DiagnosisDashboard from './DiagnosisDashboard';

// const UploadPage = () => {
//   const [showDashboard, setShowDashboard] = useState(false);
//   const [isProcessing, setIsProcessing] = useState(false);
//   const bulkInputRef = useRef<HTMLInputElement>(null);

//   const form = useForm<DentalUploadData>({
//     resolver: zodResolver(dentalUploadSchema),
//     mode: 'onChange', // Thêm để nút "Chẩn đoán" cập nhật trạng thái nhanh hơn
//     defaultValues: {
//       'lateral-skull': null,
//       'panorama': null,
//     }
//   });

//   const files = form.watch();

//   const onFileChange = (id: string, file: File | null) => {
//     if (file) {
//       const preview = URL.createObjectURL(file);
//       form.setValue(id as any, { file, preview }, { shouldValidate: true });
//     } else {
//       form.setValue(id as any, null);
//     }
//   };

//   const onSubmit = async (data: DentalUploadData) => {
//     // Chuyển sang Dashboard, việc gọi API sẽ thực hiện ở useEffect của Dashboard
//     setShowDashboard(true);
//   };

//   if (showDashboard) {
//     return <DiagnosisDashboard onBack={() => setShowDashboard(false)} uploadedImages={files} />;
//   }
//   return (
//     <>
//       <Header className="sticky top-0 z-50 w-full" />
//       <div className="min-h-screen bg-[#F8FAFC] pt-24 pb-20">
//         <div className="mx-auto max-w-6xl px-4">
//           <div className="mb-12 text-center">
//             <h2 className="text-4xl font-bold text-slate-900 tracking-tight mb-4">
//               Phân Tích Hình Ảnh Nha Khoa AI
//             </h2>
//             <p className="text-slate-500 max-w-2xl mx-auto">
//               Tải lên các phim X-quang và ảnh lâm sàng để hệ thống AI tiến hành chẩn đoán tự động, đo chỉ số Cephalometric và lập kế hoạch điều trị.
//             </p>
//           </div>

//           <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
//             {/* Section 1: Radiographic */}
//             <Card className="border-none shadow-sm bg-white overflow-hidden">
//               <CardHeader className="bg-slate-50/50 border-b border-slate-100">
//                 <div className="flex items-center justify-between">
//                   <CardTitle className="text-lg font-semibold flex items-center gap-2">
//                     <span className="w-1 h-6 bg-teal-500 rounded-full" />
//                     Phim X-Quang (Bắt buộc)
//                   </CardTitle>
//                   <Button 
//                     type="button" 
//                     variant="outline" 
//                     size="sm" 
//                     onClick={() => bulkInputRef.current?.click()}
//                     className="gap-2"
//                   >
//                     <Upload size={14} /> Tải tất cả
//                   </Button>
//                 </div>
//               </CardHeader>
//               <CardContent className="p-8">
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8 justify-items-center">
//                   <ImageUploadSlot 
//                     label="Phim Sọ Nghiêng (Cephalometric)" 
//                     value={files['lateral-skull']} 
//                     onChange={(f) => onFileChange('lateral-skull', f)}
//                   />
//                   <ImageUploadSlot 
//                     label="Phim Toàn Cảnh (Panorama)" 
//                     value={files['panorama']} 
//                     onChange={(f) => onFileChange('panorama', f)}
//                   />
//                 </div>
//               </CardContent>
//             </Card>

//             {/* Section 2: Clinical */}
//             <Card className="border-none shadow-sm bg-white overflow-hidden">
//               <CardHeader className="bg-slate-50/50 border-b border-slate-100">
//                 <CardTitle className="text-lg font-semibold flex items-center gap-2">
//                   <span className="w-1 h-6 bg-blue-500 rounded-full" />
//                   Ảnh Lâm Sàng (Tùy chọn)
//                 </CardTitle>
//               </CardHeader>
//               <CardContent className="p-8">
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8 justify-items-center">
//                   <ImageUploadSlot 
//                     label="Mặt nhai hàm trên" 
//                     value={files['upper-jaw']} 
//                     onChange={(f) => onFileChange('upper-jaw', f)}
//                   />
//                   <ImageUploadSlot 
//                     label="Mặt nhai hàm dưới" 
//                     value={files['lower-jaw']} 
//                     onChange={(f) => onFileChange('lower-jaw', f)}
//                   />
//                 </div>
//               </CardContent>
//             </Card>

//             <div className="flex justify-center pt-6">
//               <Button 
//                 type="submit" 
//                 size="lg"
//                 disabled={!form.formState.isValid || isProcessing}
//                 className="px-12 py-6 text-lg rounded-full bg-teal-600 hover:bg-teal-700 shadow-xl shadow-teal-100 transition-all gap-3"
//               >
//                 {isProcessing ? 'Đang xử lý...' : <><Sparkles size={20} /> Bắt đầu chẩn đoán ngay</>}
//               </Button>
//             </div>
            
//             <input 
//               type="file" 
//               multiple 
//               className="hidden" 
//               ref={bulkInputRef} 
//               onChange={(e) => {
//                 const f = e.target.files?.[0];
//                 if(f) onFileChange('panorama', f);
//               }}
//             />
//           </form>
//         </div>
//       </div>
//       <Footer />
//       <LoadingOverlay isVisible={isProcessing} />
//     </>
//   );
// };

// // Component con cho Slot Upload
// const ImageUploadSlot = ({ label, value, onChange }: { label: string, value: any, onChange: (f: File | null) => void }) => {
//   const inputRef = useRef<HTMLInputElement>(null);

//   return (
//     <div className="group w-full max-w-[280px]">
//       <p className="text-sm font-medium text-slate-600 mb-3 text-center">{label}</p>
//       <div 
//         onClick={() => inputRef.current?.click()}
//         className={`relative aspect-[4/3] rounded-2xl border-2 border-dashed transition-all cursor-pointer flex flex-col items-center justify-center overflow-hidden
//           ${value 
//             ? 'border-teal-500 bg-teal-50/30' 
//             : 'border-slate-200 bg-slate-50 hover:border-teal-400 hover:bg-white'}`}
//       >
//         {value ? (
//           <>
//             <img src={value.preview} className="w-full h-full object-cover" alt="Preview" />
//             <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
//               <Button variant="secondary" size="sm" className="rounded-full">Thay đổi</Button>
//             </div>
//             <div className="absolute top-2 right-2 bg-teal-500 text-white rounded-full p-1">
//               <CheckCircle2 size={16} />
//             </div>
//           </>
//         ) : (
//           <>
//             <div className="p-4 rounded-full bg-white shadow-sm mb-3 text-slate-400 group-hover:text-teal-500 group-hover:scale-110 transition-all">
//               <Upload size={24} />
//             </div>
//             <span className="text-xs font-medium text-slate-400">Click để tải ảnh</span>
//           </>
//         )}
//       </div>
//       <input 
//         type="file" 
//         className="hidden" 
//         ref={inputRef} 
//         onChange={(e) => onChange(e.target.files?.[0] || null)} 
//       />
//     </div>
//   );
// };

// export default function Page() {
//   return (
//     <Suspense fallback={<div>Loading...</div>}>
//       <UploadPage />
//     </Suspense>
//   );
// }
'use client';

import React, { useState, useRef, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LoadingOverlay } from '@/components/shared/LoadingOverlay';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { dentalUploadSchema, DentalUploadData } from './validation';
import { Upload, CheckCircle2, Image as ImageIcon, Sparkles } from 'lucide-react';
import DiagnosisDashboard from './DiagnosisDashboard';

const UploadPage = () => {
  const [showDashboard, setShowDashboard] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const bulkInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<DentalUploadData>({
    resolver: zodResolver(dentalUploadSchema),
    mode: 'onChange',
    defaultValues: {
      'lateral-skull': null,
      'panorama': null,
      'upper-jaw': null, // Thêm giá trị mặc định cho an toàn
      'lower-jaw': null,
    }
  });

  const files = form.watch();

  const onFileChange = (id: string, file: File | null) => {
    if (file) {
      const preview = URL.createObjectURL(file);
      form.setValue(id as any, { file, preview }, { shouldValidate: true });
    } else {
      form.setValue(id as any, null);
    }
  };

  // LOGIC MỚI: Xử lý tải lên hàng loạt & Tự động phân loại (Detection)
  const handleBulkUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (selectedFiles.length === 0) return;

    if (selectedFiles.length > 4) {
      toast.warning('Chỉ lấy 4 ảnh đầu tiên. Các ảnh thừa sẽ bị bỏ qua.');
    }

    // Các vị trí cần điền
    const slots = ['lateral-skull', 'panorama', 'upper-jaw', 'lower-jaw'];
    const assignedSlots = new Set<string>();
    const unassignedFiles: File[] = [];

    // Hàm phụ trợ để kiểm tra từ khóa trong tên file
    const matchKeywords = (filename: string, keywords: string[]) => 
      keywords.some(kw => filename.toLowerCase().includes(kw));

    // Bước 1: Nhận diện thông minh (Smart Detection) dựa trên tên file
    selectedFiles.slice(0, 4).forEach(file => {
      const name = file.name;
      let matched = false;

      if (!assignedSlots.has('lateral-skull') && matchKeywords(name, ['lateral', 'ceph', 'so', 'nghieng', 'skull'])) {
        onFileChange('lateral-skull', file);
        assignedSlots.add('lateral-skull');
        matched = true;
      } 
      else if (!assignedSlots.has('panorama') && matchKeywords(name, ['pano', 'toan', 'canh'])) {
        onFileChange('panorama', file);
        assignedSlots.add('panorama');
        matched = true;
      }
      else if (!assignedSlots.has('upper-jaw') && matchKeywords(name, ['upper', 'tren', 'maxi'])) {
        onFileChange('upper-jaw', file);
        assignedSlots.add('upper-jaw');
        matched = true;
      }
      else if (!assignedSlots.has('lower-jaw') && matchKeywords(name, ['lower', 'duoi', 'mand'])) {
        onFileChange('lower-jaw', file);
        assignedSlots.add('lower-jaw');
        matched = true;
      }

      // Nếu không nhận diện được qua tên, đưa vào hàng chờ
      if (!matched) {
        unassignedFiles.push(file);
      }
    });

    // Bước 2: Fill tuần tự (Fallback Order) cho các file không nhận diện được tên
    slots.forEach(slot => {
      if (!assignedSlots.has(slot) && unassignedFiles.length > 0) {
        const file = unassignedFiles.shift(); // Lấy file đầu tiên trong hàng chờ
        if (file) {
          onFileChange(slot, file);
          assignedSlots.add(slot);
        }
      }
    });

    toast.success(`Đã tự động phân loại và tải lên ${Math.min(selectedFiles.length, 4)} ảnh.`);

    // Reset input để có thể chọn lại cùng file nếu cần
    if (bulkInputRef.current) {
      bulkInputRef.current.value = '';
    }
  };

  const onSubmit = async (data: DentalUploadData) => {
    setShowDashboard(true);
  };

  if (showDashboard) {
    return <DiagnosisDashboard onBack={() => setShowDashboard(false)} uploadedImages={files} />;
  }

  return (
    <>
      <Header className="sticky top-0 z-50 w-full" />
      <div className="min-h-screen bg-[#F8FAFC] pt-24 pb-20">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mb-12 text-center">
            <h2 className="text-4xl font-bold text-slate-900 tracking-tight mb-4">
              Phân Tích Hình Ảnh Nha Khoa AI
            </h2>
            <p className="text-slate-500 max-w-2xl mx-auto">
              Tải lên các phim X-quang và ảnh lâm sàng để hệ thống AI tiến hành chẩn đoán tự động, đo chỉ số Cephalometric và lập kế hoạch điều trị.
            </p>
          </div>

          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            {/* Section 1: Radiographic */}
            <Card className="border-none shadow-sm bg-white overflow-hidden">
              <CardHeader className="bg-slate-50/50 border-b border-slate-100">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-semibold flex items-center gap-2">
                    <span className="w-1 h-6 bg-teal-500 rounded-full" />
                    Phim X-Quang (Bắt buộc)
                  </CardTitle>
                  <Button 
                    type="button" 
                    variant="outline" 
                    size="sm" 
                    onClick={() => bulkInputRef.current?.click()}
                    className="gap-2 bg-teal-50 hover:bg-teal-100 hover:text-teal-700 text-teal-600 border-teal-200 transition-colors"
                  >
                    <Upload size={14} /> Tải lên tất cả (Nhận diện tự động)
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 justify-items-center">
                  <ImageUploadSlot 
                    label="Phim Sọ Nghiêng (Cephalometric)" 
                    value={files['lateral-skull']} 
                    onChange={(f) => onFileChange('lateral-skull', f)}
                  />
                  <ImageUploadSlot 
                    label="Phim Toàn Cảnh (Panorama)" 
                    value={files['panorama']} 
                    onChange={(f) => onFileChange('panorama', f)}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Section 2: Clinical */}
            <Card className="border-none shadow-sm bg-white overflow-hidden">
              <CardHeader className="bg-slate-50/50 border-b border-slate-100">
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                  <span className="w-1 h-6 bg-blue-500 rounded-full" />
                  Ảnh Lâm Sàng (Tùy chọn)
                </CardTitle>
              </CardHeader>
              <CardContent className="p-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 justify-items-center">
                  <ImageUploadSlot 
                    label="Mặt nhai hàm trên" 
                    value={files['upper-jaw']} 
                    onChange={(f) => onFileChange('upper-jaw', f)}
                  />
                  <ImageUploadSlot 
                    label="Mặt nhai hàm dưới" 
                    value={files['lower-jaw']} 
                    onChange={(f) => onFileChange('lower-jaw', f)}
                  />
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-center pt-6">
              <Button 
                type="submit" 
                size="lg"
                disabled={!form.formState.isValid || isProcessing}
                className="px-12 py-6 text-lg rounded-full bg-teal-600 hover:bg-teal-700 shadow-xl shadow-teal-100 transition-all gap-3"
              >
                {isProcessing ? 'Đang xử lý...' : <><Sparkles size={20} /> Bắt đầu chẩn đoán ngay</>}
              </Button>
            </div>
            
            {/* THAY ĐỔI INPUT ẨN */}
            <input 
              type="file" 
              multiple 
              accept="image/*"
              className="hidden" 
              ref={bulkInputRef} 
              onChange={handleBulkUpload}
            />
          </form>
        </div>
      </div>
      <Footer />
      <LoadingOverlay isVisible={isProcessing} />
    </>
  );
};

// Component con cho Slot Upload
const ImageUploadSlot = ({ label, value, onChange }: { label: string, value: any, onChange: (f: File | null) => void }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="group w-full max-w-[280px]">
      <p className="text-sm font-medium text-slate-600 mb-3 text-center">{label}</p>
      <div 
        onClick={() => inputRef.current?.click()}
        className={`relative aspect-[4/3] rounded-2xl border-2 border-dashed transition-all cursor-pointer flex flex-col items-center justify-center overflow-hidden
          ${value 
            ? 'border-teal-500 bg-teal-50/30' 
            : 'border-slate-200 bg-slate-50 hover:border-teal-400 hover:bg-white'}`}
      >
        {value ? (
          <>
            <img src={value.preview} className="w-full h-full object-cover" alt="Preview" />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <Button variant="secondary" size="sm" className="rounded-full pointer-events-none">Thay đổi</Button>
            </div>
            <div className="absolute top-2 right-2 bg-teal-500 text-white rounded-full p-1">
              <CheckCircle2 size={16} />
            </div>
          </>
        ) : (
          <>
            <div className="p-4 rounded-full bg-white shadow-sm mb-3 text-slate-400 group-hover:text-teal-500 group-hover:scale-110 transition-all">
              <Upload size={24} />
            </div>
            <span className="text-xs font-medium text-slate-400">Click để tải ảnh</span>
          </>
        )}
      </div>
      <input 
        type="file" 
        accept="image/*"
        className="hidden" 
        ref={inputRef} 
        onChange={(e) => {
          const f = e.target.files?.[0];
          onChange(f || null);
          // Reset value để có thể chọn lại ảnh cũ
          if (e.target) e.target.value = '';
        }} 
      />
    </div>
  );
};

export default function Page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <UploadPage />
    </Suspense>
  );
}