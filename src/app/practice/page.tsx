
// // 'use client';

// // import React, { useState, useRef, useMemo } from 'react';
// // import { Button } from '@/components/ui/button';
// // import { toast } from 'sonner';
// // import {
// //   FileText, Image as ImageIcon, Play, RotateCcw, 
// //   Loader2, Contrast, Sun, Ruler, MousePointer2, Save, CheckCircle2, ChevronLeft
// // } from 'lucide-react';

// // const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://127.0.0.1:8000';

// // // --- HÀM TÍNH GÓC ---
// // const calculateAngle = (p1: any, p2: any, p3: any) => {
// //   if (!p1 || !p2 || !p3) return 0;
// //   const d12 = Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2));
// //   const d23 = Math.sqrt(Math.pow(p3.x - p2.x, 2) + Math.pow(p3.y - p2.y, 2));
// //   const d13 = Math.sqrt(Math.pow(p1.x - p3.x, 2) + Math.pow(p1.y - p3.y, 2));
// //   const cosValue = (d12 * d12 + d23 * d23 - d13 * d13) / (2 * d12 * d23);
// //   return (Math.acos(Math.max(-1, Math.min(1, cosValue))) * 180) / Math.PI;
// // };

// // const OrthoSimulatorPage = () => {
// //   const [file, setFile] = useState<File | null>(null);
// //   const [preview, setPreview] = useState<string | null>(null);
// //   const [loading, setLoading] = useState(false);
  
// //   // Dữ liệu tọa độ và kích thước ảnh
// //   const [points, setPoints] = useState<any>(null); 
// //   const [origDim, setOrigDim] = useState({ w: 1, h: 1 });
// //   const [draggingPoint, setDraggingPoint] = useState<string | null>(null);

// //   // Ảnh kết quả sau khi đã Render từ Server
// //   const [finalImage, setFinalImage] = useState<string | null>(null);

// //   const imgRef = useRef<HTMLImageElement>(null);

// //   // 1. Tải ảnh lên
// //   const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
// //     const selected = e.target.files?.[0];
// //     if (!selected) return;
// //     setFile(selected);
// //     setPreview(URL.createObjectURL(selected));
// //     setPoints(null);
// //     setFinalImage(null);
// //   };

// //   // 2. Chạy AI lấy tọa độ ban đầu (Endpoint: /predict_analysis_data)
// //   const runAnalysis = async () => {
// //     if (!file) return toast.error("Vui lòng tải ảnh lên");
// //     setLoading(true);
// //     setFinalImage(null);
// //     const formData = new FormData();
// //     formData.append('file', file);

// //     try {
// //       const res = await fetch(`${API_BASE}/api/soft-tissue/predict_analysis_data`, { method: 'POST', body: formData });
// //       const data = await res.json();
// //       setPoints(data.landmarks);
// //       setOrigDim({ w: data.image_size.width, h: data.image_size.height });
// //       toast.success('AI đã phân tích tọa độ thành công');
// //     } catch (err) {
// //       toast.error('Lỗi phân tích AI');
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   // 3. Gửi tọa độ ĐÃ CHỈNH SỬA lên Server để Render ảnh mới (Endpoint: /render_adjusted_image)
// //   const predictAdjustedResult = async () => {
// //     if (!file || !points) return;
// //     setLoading(true);
// //     const formData = new FormData();
// //     formData.append('file', file);
// //     formData.append('points', JSON.stringify(points)); // Gửi points dưới dạng string JSON

// //     try {
// //       const res = await fetch(`${API_BASE}/api/soft-tissue/render_adjusted_image`, { method: 'POST', body: formData });
// //       if (!res.ok) throw new Error();
      
// //       const blob = await res.blob();
// //       setFinalImage(URL.createObjectURL(blob));
// //       toast.success('Đã dự đoán kết quả chỉnh sửa thành công!');
// //     } catch (err) {
// //       toast.error('Lỗi khi kết xuất ảnh dự đoán');
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   // 4. Xử lý kéo thả điểm
// //   const handleMouseMove = (e: React.MouseEvent) => {
// //     if (!draggingPoint || !imgRef.current) return;
// //     const rect = imgRef.current.getBoundingClientRect();
// //     const scaleX = origDim.w / rect.width;
// //     const scaleY = origDim.h / rect.height;

// //     setPoints((prev: any) => ({
// //       ...prev,
// //       [draggingPoint]: { 
// //         x: Math.max(0, Math.min(origDim.w, (e.clientX - rect.left) * scaleX)), 
// //         y: Math.max(0, Math.min(origDim.h, (e.clientY - rect.top) * scaleY)) 
// //       }
// //     }));
// //   };

// //   // 5. Tính toán thông số hiển thị ở Sidebar
// //   const stats = useMemo(() => {
// //     if (!points) return { sna: "--", snb: "--", anb: "--" };
// //     const sna = calculateAngle(points.S, points.N, points.A);
// //     const snb = calculateAngle(points.S, points.N, points.B);
// //     return { sna: sna.toFixed(2), snb: snb.toFixed(2), anb: (sna - snb).toFixed(2) };
// //   }, [points]);

// //   return (
// //     <div className="flex h-screen bg-[#f0f2f5] select-none" onMouseMove={handleMouseMove} onMouseUp={() => setDraggingPoint(null)}>
      
// //       {/* SIDEBAR TRÁI */}
// //       <div className="w-[420px] bg-white border-r flex flex-col shadow-xl z-20">
// //         <div className="bg-[#003854] text-white p-4 font-bold text-sm tracking-widest">THÔNG SỐ PHÂN TÍCH</div>
        
// //         <div className="p-5 flex-1 space-y-6 overflow-y-auto">
// //           <div className="bg-blue-50 border border-blue-200 p-3 rounded-lg text-[11px] text-blue-700 leading-relaxed">
// //              <p className="font-bold flex items-center gap-2 mb-1"><MousePointer2 size={14}/> Hướng dẫn:</p>
// //              Kéo các <b>điểm đỏ</b> trên phim để điều chỉnh. Sau khi ưng ý, bấm nút <b>"Dự đoán kết quả"</b> phía dưới để nhận hình ảnh mô phỏng.
// //           </div>

// //           <div>
// //              <p className="text-[10px] font-bold text-slate-400 uppercase mb-3">Kết quả Steiner hiện tại:</p>
// //              <div className="grid grid-cols-2 gap-2 text-sm">
// //                 <div className="p-3 bg-slate-50 rounded border">SNA: <span className="font-bold text-blue-600">{stats.sna}°</span></div>
// //                 <div className="p-3 bg-slate-50 rounded border">SNB: <span className="font-bold text-blue-600">{stats.snb}°</span></div>
// //                 <div className="p-3 bg-red-50 border border-red-100 rounded col-span-2 text-center">
// //                   ANB: <span className="font-extrabold text-red-600 text-lg">{stats.anb}°</span>
// //                 </div>
// //              </div>
// //           </div>

// //           {points && (
// //              <div className="p-4 bg-gray-50 border rounded-xl">
// //                 <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Chẩn đoán dự kiến:</p>
// //                 <p className="font-bold text-slate-700">
// //                    {parseFloat(stats.anb) > 4 ? "Hạng II (Hô hàm trên)" : parseFloat(stats.anb) < 0 ? "Hạng III (Móm hàm dưới)" : "Hạng I (Bình thường)"}
// //                 </p>
// //              </div>
// //           )}
// //         </div>

// //         <div className="p-4 border-t bg-slate-50 space-y-3">
// //           <Button 
// //             disabled={!points || loading} 
// //             onClick={predictAdjustedResult}
// //             className="w-full bg-blue-600 hover:bg-blue-700 h-12 shadow-lg transition-all"
// //           >
// //              {loading ? <Loader2 className="animate-spin mr-2"/> : <CheckCircle2 className="mr-2" size={18}/>}
// //              DỰ ĐOÁN KẾT QUẢ ĐÃ CHỈNH SỬA
// //           </Button>
// //           <Button className="w-full bg-red-600 hover:bg-red-700 h-10 text-xs">
// //             <FileText size={16} className="mr-2" /> XUẤT BÁO CÁO PHÂN TÍCH
// //           </Button>
// //         </div>
// //       </div>

// //       {/* VÙNG HIỂN THỊ PHIM */}
// //       <div className="flex-1 flex flex-col bg-[#1a1c1e] relative">
// //         <div className="h-12 bg-[#003854] flex items-center px-6 justify-between shadow-md">
// //           <div className="flex items-center gap-3">
// //              <span className="text-white text-xs font-bold tracking-widest">X-RAY INTERACTIVE ANALYSIS</span>
// //              {finalImage && <span className="bg-green-500 text-white text-[10px] px-2 py-0.5 rounded-full animate-pulse">PREDICTED VIEW</span>}
// //           </div>
// //           <Button onClick={runAnalysis} disabled={loading || !file} className="bg-green-600 hover:bg-green-500 h-8 text-xs px-6">
// //             {loading ? <Loader2 className="animate-spin mr-2" size={14}/> : <Play size={14} className="mr-2" fill="currentColor"/>} CHẠY AI PHÂN TÍCH
// //           </Button>
// //         </div>

// //         <div className="flex-1 flex overflow-hidden">
// //           {/* Toolbar */}
// //           <div className="w-14 bg-gray-100 border-r flex flex-col items-center py-6 gap-6 shadow-inner">
// //              <label className="p-3 bg-white rounded-2xl shadow-md cursor-pointer hover:bg-blue-50 text-blue-600 transition-all">
// //                 <ImageIcon size={22}/><input type="file" className="hidden" onChange={handleImageUpload}/>
// //              </label>
// //              <button onClick={() => {setPoints(null); setFinalImage(null);}} className="p-2 text-slate-400 hover:text-red-500 transition-colors"><RotateCcw size={22}/></button>
// //              <div className="w-8 h-[1px] bg-gray-300"></div>
// //              <button className="text-slate-400 hover:text-blue-500"><Sun size={22}/></button>
// //              <button className="text-slate-400 hover:text-blue-500"><Ruler size={22}/></button>
// //           </div>

// //           {/* Canvas chính */}
// //           <div className="flex-1 relative flex items-center justify-center p-8 overflow-hidden">
// //             {preview ? (
// //               <div className="relative inline-block group">
// //                 <img 
// //                   ref={imgRef}
// //                   src={finalImage || preview} 
// //                   className={`max-h-[82vh] shadow-[0_0_60px_rgba(0,0,0,0.8)] border border-white/5 transition-opacity duration-500 ${loading ? 'opacity-50' : 'opacity-100'}`} 
// //                   draggable={false}
// //                 />
                
// //                 {/* Lớp SVG Chỉ hiện khi đang ở chế độ Chỉnh sửa (Không có finalImage) */}
// //                 {!finalImage && points && (
// //                   <svg viewBox={`0 0 ${origDim.w} ${origDim.h}`} className="absolute top-0 left-0 w-full h-full overflow-visible pointer-events-none">
// //                     {/* Vẽ đường nối */}
// //                     <g stroke="#00ff00" strokeWidth={origDim.w * 0.003} strokeOpacity="0.7">
// //                       <line x1={points.S.x} y1={points.S.y} x2={points.N.x} y2={points.N.y} />
// //                       <line x1={points.N.x} y1={points.N.y} x2={points.A.x} y2={points.A.y} />
// //                       <line x1={points.N.x} y1={points.N.y} x2={points.B.x} y2={points.B.y} />
// //                     </g>
// //                     {/* Vẽ điểm nắm kéo */}
// //                     {Object.entries(points).map(([name, pos]: [string, any]) => (
// //                       <g key={name} className="pointer-events-auto cursor-grab active:cursor-grabbing" onMouseDown={() => setDraggingPoint(name)}>
// //                         <circle cx={pos.x} cy={pos.y} r={origDim.w * 0.008} fill="#ff3b30" stroke="white" strokeWidth={origDim.w * 0.0015} />
// //                         <text x={pos.x + 12} y={pos.y - 12} fill="yellow" fontSize={origDim.w * 0.022} fontWeight="bold" className="drop-shadow-lg">{name}</text>
// //                       </g>
// //                     ))}
// //                   </svg>
// //                 )}

// //                 {/* Nút quay lại chỉnh sửa khi đang xem ảnh dự đoán */}
// //                 {finalImage && (
// //                   <Button 
// //                     variant="outline" 
// //                     onClick={() => setFinalImage(null)}
// //                     className="absolute top-4 right-4 bg-black/50 text-white border-white/20 hover:bg-black/80 h-8 text-[10px]"
// //                   >
// //                     <ChevronLeft size={14} className="mr-1"/> QUAY LẠI CHỈNH SỬA
// //                   </Button>
// //                 )}

// //                 {loading && (
// //                    <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center rounded-lg backdrop-blur-[2px]">
// //                       <Loader2 size={48} className="text-blue-400 animate-spin mb-4"/>
// //                       <p className="text-white font-bold tracking-widest text-xs uppercase">Đang xử lý hình ảnh...</p>
// //                    </div>
// //                 )}
// //               </div>
// //             ) : (
// //               <div className="flex flex-col items-center gap-4 text-slate-700">
// //                 <MousePointer2 size={60} className="opacity-10 animate-bounce" />
// //                 <p className="text-[10px] font-bold tracking-[0.4em] uppercase">Vui lòng tải phim X-Quang</p>
// //               </div>
// //             )}
// //           </div>
// //         </div>
// //       </div>
// //     </div>
// //   );
// // };

// // export default OrthoSimulatorPage;
// 'use client';

// import React, { useState, useRef, useMemo } from 'react';
// import { Button } from '@/components/ui/button';
// import { toast } from 'sonner';
// import {
//   FileText, Image as ImageIcon, Play, RotateCcw, 
//   Loader2, Contrast, Sun, Ruler, MousePointer2, 
//   ArrowLeftRight, Split, ChevronLeft, CheckCircle2, Wand2
// } from 'lucide-react';

// const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://127.0.0.1:8000';

// // --- HÀM TÍNH TOÁN GÓC ---
// const calculateAngle = (p1: any, p2: any, p3: any) => {
//   if (!p1 || !p2 || !p3) return 0;
//   const d12 = Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2));
//   const d23 = Math.sqrt(Math.pow(p3.x - p2.x, 2) + Math.pow(p3.y - p2.y, 2));
//   const d13 = Math.sqrt(Math.pow(p1.x - p3.x, 2) + Math.pow(p1.y - p3.y, 2));
//   const cosValue = (d12 * d12 + d23 * d23 - d13 * d13) / (2 * d12 * d23);
//   return (Math.acos(Math.max(-1, Math.min(1, cosValue))) * 180) / Math.PI;
// };

// const OrthoSimulatorPage = () => {
//   const [file, setFile] = useState<File | null>(null);
//   const [preview, setPreview] = useState<string | null>(null);
//   const [loading, setLoading] = useState(false);
  
//   // Quản lý tọa độ
//   const [initialPoints, setInitialPoints] = useState<any>(null); // Điểm gốc AI trả về (để làm mốc morph)
//   const [points, setPoints] = useState<any>(null);              // Điểm người dùng đang kéo
//   const [origDim, setOrigDim] = useState({ w: 1, h: 1 });
//   const [draggingPoint, setDraggingPoint] = useState<string | null>(null);

//   // Quản lý mô phỏng và so sánh
//   const [morphedImage, setMorphedImage] = useState<string | null>(null);
//   const [compareMode, setCompareMode] = useState(false);

//   const imgRef = useRef<HTMLImageElement>(null);

//   // 1. Tải ảnh lên
//   const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const selected = e.target.files?.[0];
//     if (!selected) return;
//     setFile(selected);
//     setPreview(URL.createObjectURL(selected));
//     setPoints(null);
//     setInitialPoints(null);
//     setMorphedImage(null);
//     setCompareMode(false);
//   };

//   // 2. Chạy AI lấy tọa độ ban đầu
//   const runAnalysis = async () => {
//     if (!file) return toast.error("Vui lòng tải ảnh lên");
//     setLoading(true);
//     const formData = new FormData();
//     formData.append('file', file);

//     try {
//       const res = await fetch(`${API_BASE}/api/soft-tissue/predict_analysis_data`, { method: 'POST', body: formData });
//       const data = await res.json();
//       setPoints(data.landmarks);
//       setInitialPoints(data.landmarks); // Lưu lại bản gốc để morph
//       setOrigDim({ w: data.image_size.width, h: data.image_size.height });
//       toast.success('Đã nhận dữ liệu phân tích mốc giải phẫu');
//     } catch (err) {
//       toast.error('Lỗi kết nối máy chủ AI');
//     } finally {
//       setLoading(false);
//     }
//   };

//   // 3. Gửi yêu cầu nắn ảnh (Morphing) dựa trên sự thay đổi tọa độ
// const handleSimulateMorphing = async () => {
//     // KIỂM TRA DỮ LIỆU ĐẦU VÀO
//     if (!file || !points || !initialPoints) {
//       toast.error("Thiếu dữ liệu để mô phỏng. Hãy chạy AI trước.");
//       return;
//     }
    
//     setLoading(true);
//     const formData = new FormData();
//     formData.append('file', file);
//     // Phải dùng JSON.stringify
//     formData.append('initial_points', JSON.stringify(initialPoints));
//     formData.append('target_points', JSON.stringify(points));

//     try {
//       const res = await fetch(`${API_BASE}/api/soft-tissue/simulate_morphing`, { 
//         method: 'POST', 
//         body: formData 
//       });

//       if (!res.ok) {
//           const errorData = await res.json();
//           throw new Error(errorData.detail || "Lỗi Server");
//       }

//       const blob = await res.blob();
//       const url = URL.createObjectURL(blob);
//       setMorphedImage(url);
//       setCompareMode(true);
//       toast.success('Mô phỏng thành công!');
//     } catch (err: any) {
//       console.error(err);
//       toast.error(`Lỗi: ${err.message}`);
//     } finally {
//       setLoading(false);
//     }
// };

//   // 4. Xử lý kéo thả
//   const handleMouseMove = (e: React.MouseEvent) => {
//     if (!draggingPoint || !imgRef.current || compareMode) return;
//     const rect = imgRef.current.getBoundingClientRect();
//     const scaleX = origDim.w / rect.width;
//     const scaleY = origDim.h / rect.height;

//     setPoints((prev: any) => ({
//       ...prev,
//       [draggingPoint]: { 
//         x: (e.clientX - rect.left) * scaleX, 
//         y: (e.clientY - rect.top) * scaleY 
//       }
//     }));
//   };

//   // 5. Tính toán kết quả hiển thị
//   const stats = useMemo(() => {
//     if (!points) return { sna: "--", snb: "--", anb: "--" };
//     const sna = calculateAngle(points.S, points.N, points.A);
//     const snb = calculateAngle(points.S, points.N, points.B);
//     return { sna: sna.toFixed(2), snb: snb.toFixed(2), anb: (sna - snb).toFixed(2) };
//   }, [points]);

//   return (
//     <div className="flex h-screen bg-[#f0f2f5] select-none overflow-hidden" 
//          onMouseMove={handleMouseMove} 
//          onMouseUp={() => setDraggingPoint(null)}>
      
//       {/* SIDEBAR TRÁI */}
//       <div className="w-[400px] bg-white border-r flex flex-col shadow-2xl z-20">
//         <div className="bg-[#003854] text-white p-4 font-bold text-sm tracking-widest flex justify-between items-center">
//           THÔNG SỐ PHÂN TÍCH
//           {compareMode && <span className="text-[10px] bg-orange-500 px-2 py-0.5 rounded">COMPARE MODE</span>}
//         </div>
        
//         <div className="p-5 flex-1 space-y-6 overflow-y-auto">
//           <div className="bg-blue-50 border border-blue-200 p-3 rounded-lg text-[11px] text-blue-700">
//              <p className="font-bold flex items-center gap-2 mb-1"><Wand2 size={14}/> Quy trình mô phỏng:</p>
//              1. Chạy AI lấy mốc gốc <br/>
//              2. Kéo điểm đỏ để chỉnh xương/mô mềm <br/>
//              3. Bấm <b>Mô phỏng biến dạng</b> để nắn ảnh.
//           </div>

//           <div className="space-y-4">
//              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Kết quả góc Steiner:</p>
//              <div className="space-y-2">
//                 <div className="flex justify-between p-3 bg-slate-50 rounded border text-sm">
//                    <span>Góc SNA:</span> <span className="font-bold text-blue-600">{stats.sna}°</span>
//                 </div>
//                 <div className="flex justify-between p-3 bg-slate-50 rounded border text-sm">
//                    <span>Góc SNB:</span> <span className="font-bold text-blue-600">{stats.snb}°</span>
//                 </div>
//                 <div className="flex justify-between p-4 bg-red-50 border border-red-100 rounded-lg">
//                    <span className="font-bold text-red-800">Chỉ số ANB:</span>
//                    <span className="font-black text-red-600 text-xl">{stats.anb}°</span>
//                 </div>
//              </div>
//           </div>
//         </div>

//         <div className="p-4 border-t bg-slate-50 space-y-3">
//           <Button 
//             onClick={handleSimulateMorphing}
//             disabled={!points || loading || compareMode}
//             className="w-full bg-blue-600 hover:bg-blue-700 h-12 shadow-lg"
//           >
//              {loading ? <Loader2 className="animate-spin mr-2"/> : <ArrowLeftRight className="mr-2" size={18}/>}
//              MÔ PHỎNG BIẾN DẠNG ẢNH
//           </Button>

//           {morphedImage && (
//             <Button 
//               variant="outline"
//               onClick={() => setCompareMode(!compareMode)}
//               className={`w-full h-10 ${compareMode ? 'bg-orange-50 border-orange-200 text-orange-600' : ''}`}
//             >
//               <Split className="mr-2" size={16}/> {compareMode ? "QUAY LẠI CHỈNH SỬA" : "SO SÁNH TRƯỚC / SAU"}
//             </Button>
//           )}

//           <Button className="w-full bg-red-600 hover:bg-red-700 h-10 text-xs">
//             <FileText size={16} className="mr-2" /> XUẤT BÁO CÁO PHÂN TÍCH
//           </Button>
//         </div>
//       </div>

//       {/* VÙNG HIỂN THỊ CHÍNH */}
//       <div className="flex-1 flex flex-col bg-[#1a1c1e] relative">
//         <div className="h-12 bg-[#003854] flex items-center px-6 justify-between shadow-md">
//           <div className="flex items-center gap-4">
//              <span className="text-white text-xs font-bold tracking-widest uppercase">X-Ray Morphing Simulator</span>
//           </div>
//           <Button onClick={runAnalysis} disabled={loading || !file} className="bg-green-600 hover:bg-green-500 h-8 text-xs px-6 transition-all">
//             {loading ? <Loader2 className="animate-spin mr-2" size={14}/> : <Play size={14} className="mr-2" fill="currentColor"/>} CHẠY AI PHÂN TÍCH
//           </Button>
//         </div>

//         <div className="flex-1 flex overflow-hidden">
//           {/* Toolbar dọc */}
//           <div className="w-14 bg-gray-100 border-r flex flex-col items-center py-6 gap-6 shadow-inner">
//              <label className="p-3 bg-white rounded-2xl shadow-md cursor-pointer hover:bg-blue-50 text-blue-600 transition-all border border-blue-100">
//                 <ImageIcon size={22}/><input type="file" className="hidden" onChange={handleImageUpload}/>
//              </label>
//              <button onClick={() => {setPoints(null); setMorphedImage(null); setCompareMode(false);}} className="p-2 text-slate-400 hover:text-red-500 transition-colors"><RotateCcw size={22}/></button>
//              <div className="w-8 h-[1px] bg-gray-300"></div>
//              <button className="text-slate-400 hover:text-blue-500"><Sun size={22}/></button>
//              <button className="text-slate-400 hover:text-blue-500"><Ruler size={22}/></button>
//           </div>

//           {/* Vùng Canvas */}
//           <div className="flex-1 relative flex items-center justify-center p-6 bg-[#0c0d0e]">
//             {preview ? (
//               <>
//                 {compareMode && morphedImage ? (
//                   /* --- CHẾ ĐỘ SO SÁNH TRƯỚC/SAU --- */
//                   <div className="flex w-full h-full gap-4 p-4 animate-in fade-in zoom-in duration-300">
//                     <div className="flex-1 flex flex-col gap-2">
//                        <span className="text-center text-[10px] font-bold text-gray-500 tracking-widest uppercase">Ảnh gốc ban đầu</span>
//                        <div className="flex-1 overflow-hidden rounded-xl border border-white/10 bg-black/40">
//                           <img src={preview} className="w-full h-full object-contain" />
//                        </div>
//                     </div>
//                     <div className="flex-1 flex flex-col gap-2">
//                        <span className="text-center text-[10px] font-bold text-orange-400 tracking-widest uppercase">Mô phỏng sau chỉnh sửa</span>
//                        <div className="flex-1 overflow-hidden rounded-xl border border-orange-500/30 bg-black/40 shadow-[0_0_30px_rgba(249,115,22,0.1)]">
//                           <img src={morphedImage} className="w-full h-full object-contain" />
//                        </div>
//                     </div>
//                   </div>
//                 ) : (
//                   /* --- CHẾ ĐỘ CHỈNH SỬA INTERACTIVE --- */
//                   <div className="relative inline-block">
//                     <img 
//                       ref={imgRef}
//                       src={preview} 
//                       className="max-h-[82vh] shadow-[0_0_60px_rgba(0,0,0,0.8)] border border-white/5" 
//                       draggable={false}
//                     />
                    
//                     {/* SVG Kéo thả - Chỉ hiện khi chưa ở chế độ so sánh */}
//                     {points && (
//                       <svg viewBox={`0 0 ${origDim.w} ${origDim.h}`} className="absolute top-0 left-0 w-full h-full overflow-visible pointer-events-none">
//                         <g stroke="#00ff00" strokeWidth={origDim.w * 0.003} strokeOpacity="0.6">
//                           <line x1={points.S.x} y1={points.S.y} x2={points.N.x} y2={points.N.y} />
//                           <line x1={points.N.x} y1={points.N.y} x2={points.A.x} y2={points.A.y} />
//                           <line x1={points.N.x} y1={points.N.y} x2={points.B.x} y2={points.B.y} />
//                         </g>
//                         {Object.entries(points).map(([name, pos]: [string, any]) => (
//                           <g key={name} className="pointer-events-auto cursor-move" onMouseDown={() => setDraggingPoint(name)}>
//                             <circle cx={pos.x} cy={pos.y} r={origDim.w * 0.009} fill="#ef4444" stroke="white" strokeWidth={origDim.w * 0.002} />
//                             <text x={pos.x + 15} y={pos.y - 15} fill="yellow" fontSize={origDim.w * 0.024} fontWeight="bold" className="drop-shadow-lg">{name}</text>
//                           </g>
//                         ))}
//                       </svg>
//                     )}

//                     {loading && (
//                        <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center backdrop-blur-sm rounded-lg">
//                           <Loader2 size={50} className="text-blue-500 animate-spin mb-4"/>
//                           <p className="text-white font-bold tracking-[0.3em] text-xs uppercase">Đang mô phỏng biến dạng...</p>
//                        </div>
//                     )}
//                   </div>
//                 )}
//               </>
//             ) : (
//               <div className="flex flex-col items-center gap-4 text-slate-800">
//                 <MousePointer2 size={60} className="opacity-10 text-white animate-pulse" />
//                 <p className="text-[10px] font-bold tracking-[0.4em] uppercase text-slate-500">Vui lòng tải phim X-Quang</p>
//               </div>
//             )}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default OrthoSimulatorPage;
'use client';

import React, { useState, useRef, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import {
  FileText, Image as ImageIcon, Play, RotateCcw, 
  Loader2, Contrast, Sun, Ruler, MousePointer2, 
  ArrowLeftRight, Split, ChevronLeft, CheckCircle2, Wand2, Activity, UploadCloud
} from 'lucide-react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://127.0.0.1:8000';

// --- HÀM TÍNH TOÁN GÓC HÌNH HỌC ---
const calculateAngle = (p1: any, p2: any, p3: any) => {
  if (!p1 || !p2 || !p3) return 0;
  const d12 = Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2));
  const d23 = Math.sqrt(Math.pow(p3.x - p2.x, 2) + Math.pow(p3.y - p2.y, 2));
  const d13 = Math.sqrt(Math.pow(p1.x - p3.x, 2) + Math.pow(p1.y - p3.y, 2));
  const cosValue = (d12 * d12 + d23 * d23 - d13 * d13) / (2 * d12 * d23);
  return (Math.acos(Math.max(-1, Math.min(1, cosValue))) * 180) / Math.PI;
};

const OrthoSimulatorPage = () => {
  // --- STATE QUẢN LÝ FILE & ẢNH ---
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  
  // --- STATE TỌA ĐỘ VÀ KÉO THẢ ---
  const [initialPoints, setInitialPoints] = useState<any>(null); // Điểm mốc gốc từ AI
  const [points, setPoints] = useState<any>(null);              // Điểm đang được người dùng điều chỉnh
  const [origDim, setOrigDim] = useState({ w: 1, h: 1 });
  const [draggingPoint, setDraggingPoint] = useState<string | null>(null);

  // --- STATE MÔ PHỎNG & SO SÁNH ---
  const [morphedImage, setMorphedImage] = useState<string | null>(null);
  const [compareMode, setCompareMode] = useState(false);

  const imgRef = useRef<HTMLImageElement>(null);

  // 1. XỬ LÝ TẢI ẢNH LÊN
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
    // Reset mọi dữ liệu cũ
    setPoints(null);
    setInitialPoints(null);
    setMorphedImage(null);
    setCompareMode(false);
    toast.success("Đã tải phim X-quang lên hệ thống");
  };

  // 2. CHẠY AI LẤY TỌA ĐỘ BAN ĐẦU
  const runAnalysis = async () => {
    if (!file) return toast.error("Vui lòng tải ảnh lên trước");
    setLoading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch(`${API_BASE}/api/soft-tissue/predict_analysis_data`, { method: 'POST', body: formData });
      if (!res.ok) throw new Error();
      const data = await res.json();
      
      setPoints(data.landmarks);
      setInitialPoints(data.landmarks);
      setOrigDim({ w: data.image_size.width, h: data.image_size.height });
      toast.success('AI đã phân tích các điểm mốc thành công');
    } catch (err) {
      toast.error('Lỗi khi kết nối với máy chủ AI');
    } finally {
      setLoading(false);
    }
  };

  // 3. MÔ PHỎNG BIẾN DẠNG (MORPHING)
  const handleSimulateMorphing = async () => {
    if (!file || !points || !initialPoints) {
      toast.error("Vui lòng chạy AI phân tích trước khi mô phỏng");
      return;
    }
    setLoading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('initial_points', JSON.stringify(initialPoints));
    formData.append('target_points', JSON.stringify(points));

    try {
      const res = await fetch(`${API_BASE}/api/soft-tissue/simulate_morphing`, { method: 'POST', body: formData });
      if (!res.ok) throw new Error("Lỗi Server khi xử lý biến dạng");
      const blob = await res.blob();
      setMorphedImage(URL.createObjectURL(blob));
      setCompareMode(true); // Bật so sánh ngay sau khi nắn xong
      toast.success('Đã hoàn tất mô phỏng biến dạng tầng mặt');
    } catch (err: any) {
      toast.error(err.message || 'Lỗi mô phỏng');
    } finally {
      setLoading(false);
    }
  };

  // 4. XỬ LÝ KÉO THẢ ĐIỂM SVG
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!draggingPoint || !imgRef.current || compareMode) return;
    const rect = imgRef.current.getBoundingClientRect();
    const scaleX = origDim.w / rect.width;
    const scaleY = origDim.h / rect.height;

    setPoints((prev: any) => ({
      ...prev,
      [draggingPoint]: { 
        x: Math.max(0, Math.min(origDim.w, (e.clientX - rect.left) * scaleX)), 
        y: Math.max(0, Math.min(origDim.h, (e.clientY - rect.top) * scaleY)) 
      }
    }));
  };

  // 5. TÍNH TOÁN THÔNG SỐ & CHẨN ĐOÁN (REAL-TIME)
  const analysisData = useMemo(() => {
    if (!points) return { sna: 0, snb: 0, anb: 0, diagnosis: "--", statusColor: "text-slate-400", bgBox: "bg-slate-50" };
    
    const sna = calculateAngle(points.S, points.N, points.A);
    const snb = calculateAngle(points.S, points.N, points.B);
    const anb = sna - snb;

    let diagnosis = "Bình thường (Class I)";
    let statusColor = "text-green-600";
    let bgBox = "bg-green-50 border-green-200";

    if (anb > 4) {
      diagnosis = "Hô hàm trên (Class II)";
      statusColor = "text-red-600";
      bgBox = "bg-red-50 border-red-200";
    } else if (anb < 0) {
      diagnosis = "Móm hàm dưới (Class III)";
      statusColor = "text-red-600";
      bgBox = "bg-red-50 border-red-200";
    }

    return { sna, snb, anb, diagnosis, statusColor, bgBox };
  }, [points]);

  return (
    <div className="flex h-screen bg-[#f0f2f5] select-none overflow-hidden" 
         onMouseMove={handleMouseMove} 
         onMouseUp={() => setDraggingPoint(null)}>
      
      {/* --- SIDEBAR TRÁI: THÔNG SỐ & CHẨN ĐOÁN --- */}
      <div className="w-[400px] bg-white border-r flex flex-col shadow-2xl z-20">
        <div className="bg-[#003854] text-white p-4 font-bold text-sm tracking-widest uppercase">Thông số phân tích</div>
        
        <div className="p-5 flex-1 space-y-6 overflow-y-auto">
          {/* Box Quy trình */}
          <div className="bg-blue-50 border border-blue-200 p-3 rounded-lg text-[11px] text-blue-700 leading-relaxed italic">
             <Wand2 size={14} className="inline mr-1 mb-1"/> 
             <b>Quy trình mô phỏng:</b> 1. Chạy AI lấy mốc - 2. Kéo điểm đỏ điều chỉnh - 3. Bấm Mô phỏng biến dạng.
          </div>

          {/* Kết quả Steiner */}
          <div className="space-y-4">
             <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Kết quả góc Steiner:</p>
             <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-slate-50 border rounded-lg text-sm">SNA: <span className="font-bold text-blue-700">{analysisData.sna.toFixed(2)}°</span></div>
                <div className="p-3 bg-slate-50 border rounded-lg text-sm">SNB: <span className="font-bold text-blue-700">{analysisData.snb.toFixed(2)}°</span></div>
             </div>
             <div className="p-4 bg-slate-50 border rounded-lg text-center">
                <p className="text-[10px] text-slate-500 uppercase mb-1 font-bold">Chỉ số ANB (SNA - SNB)</p>
                <p className={`text-2xl font-black ${analysisData.statusColor}`}>{analysisData.anb.toFixed(2)}°</p>
             </div>
          </div>

          {/* BOX CHẨN ĐOÁN LÂM SÀNG (ĐÃ KẾT HỢP) */}
          <div className={`p-5 rounded-xl border-2 transition-all shadow-sm ${analysisData.bgBox}`}>
             <div className="flex items-center gap-2 mb-2 text-slate-500">
                <Activity size={16}/>
                <p className="text-[10px] font-bold uppercase tracking-widest">Kết luận lâm sàng:</p>
             </div>
             <p className={`text-lg font-extrabold text-center uppercase leading-tight ${analysisData.statusColor}`}>
                {analysisData.diagnosis}
             </p>
          </div>
        </div>

        {/* Nút điều khiển phía dưới Sidebar */}
        <div className="p-4 border-t bg-slate-50 space-y-3">
          <Button 
            onClick={handleSimulateMorphing} 
            disabled={!points || loading || compareMode} 
            className="w-full bg-blue-600 hover:bg-blue-700 h-12 shadow-lg transition-transform active:scale-95"
          >
             {loading ? <Loader2 className="animate-spin mr-2"/> : <ArrowLeftRight className="mr-2" size={18}/>} 
             MÔ PHỎNG BIẾN DẠNG ẢNH
          </Button>

          {morphedImage && (
            <Button 
              variant="outline" 
              onClick={() => setCompareMode(!compareMode)} 
              className={`w-full h-10 border-orange-200 ${compareMode ? 'bg-orange-600 text-white hover:bg-orange-700' : 'text-orange-600 hover:bg-orange-50'}`}
            >
              <Split className="mr-2" size={16}/> {compareMode ? "QUAY LẠI CHỈNH SỬA" : "SO SÁNH TRƯỚC / SAU"}
            </Button>
          )}

          <Button className="w-full bg-red-600 hover:bg-red-700 h-10 text-xs">
            <FileText size={16} className="mr-2" /> XUẤT BÁO CÁO PHÂN TÍCH
          </Button>
        </div>
      </div>

      {/* --- VÙNG HIỂN THỊ CHÍNH --- */}
      <div className="flex-1 flex flex-col bg-[#1a1c1e] relative">
        {/* Header Header */}
        <div className="h-12 bg-[#003854] flex items-center px-6 justify-between shadow-md z-10">
          <div className="flex items-center gap-3">
             <span className="text-white text-xs font-bold tracking-widest uppercase">X-Ray Morphing Simulator</span>
             {compareMode && <span className="bg-orange-500 text-white text-[9px] px-2 py-0.5 rounded-full animate-pulse font-bold">COMPARE MODE</span>}
          </div>
          <Button onClick={runAnalysis} disabled={loading || !file} className="bg-green-600 hover:bg-green-500 h-8 text-xs px-6">
            {loading ? <Loader2 className="animate-spin mr-2" size={14}/> : <Play size={14} className="mr-2" fill="currentColor"/>} CHẠY AI PHÂN TÍCH
          </Button>
        </div>

        <div className="flex-1 flex overflow-hidden">
          {/* Toolbar dọc */}
          <div className="w-14 bg-gray-100 border-r flex flex-col items-center py-6 gap-6 shadow-inner">
             <label className="p-3 bg-white rounded-2xl shadow-md cursor-pointer hover:bg-blue-50 text-blue-600 transition-all border border-blue-100">
                <ImageIcon size={22}/><input type="file" className="hidden" onChange={handleImageUpload} accept="image/*"/>
             </label>
             <button onClick={() => {setPoints(null); setMorphedImage(null); setCompareMode(false); setPreview(null);}} className="p-2 text-slate-400 hover:text-red-500 transition-colors">
                <RotateCcw size={22}/>
             </button>
             <div className="w-8 h-[1px] bg-gray-300"></div>
             <button className="text-slate-400 hover:text-blue-500"><Sun size={22}/></button>
             <button className="text-slate-400 hover:text-blue-500"><Ruler size={22}/></button>
          </div>

          {/* Canvas chứa phim */}
          <div className="flex-1 relative flex items-center justify-center p-8 bg-[#0c0d0e]">
            {!preview ? (
              /* Màn hình trống: Hướng dẫn tải ảnh */
              <div className="flex flex-col items-center gap-6 animate-in fade-in duration-700">
                <div className="w-24 h-24 bg-slate-800 rounded-full flex items-center justify-center border-2 border-dashed border-slate-600 shadow-inner">
                  <UploadCloud size={40} className="text-slate-500" />
                </div>
                <div className="text-center space-y-3">
                  <p className="text-slate-400 font-bold tracking-[0.3em] uppercase text-[10px]">Chưa có phim X-quang</p>
                  <label className="block px-8 py-2.5 bg-blue-600 text-white rounded-full text-xs font-bold cursor-pointer hover:bg-blue-500 transition-all shadow-xl">
                    TẢI PHIM LÊN NGAY
                    <input type="file" className="hidden" onChange={handleImageUpload} accept="image/*" />
                  </label>
                </div>
              </div>
            ) : (
              /* Màn hình hiển thị ảnh */
              <div className="relative inline-block overflow-hidden rounded-lg shadow-2xl border border-white/5 bg-black">
                {compareMode && morphedImage ? (
                  /* CHẾ ĐỘ SO SÁNH TRƯỚC/SAU */
                  <div className="flex gap-4 p-2 animate-in zoom-in duration-500 h-full max-h-[82vh]">
                    <div className="relative flex flex-col">
                       <p className="absolute top-2 left-2 bg-black/70 text-white px-2 py-1 text-[9px] rounded font-bold uppercase tracking-widest z-10">Trước (Gốc)</p>
                       <img src={preview} className="h-full object-contain opacity-80" />
                    </div>
                    <div className="relative flex flex-col border-l border-white/20">
                       <p className="absolute top-2 left-2 bg-blue-600 text-white px-2 py-1 text-[9px] rounded font-bold uppercase tracking-widest z-10">Sau (Mô phỏng)</p>
                       <img src={morphedImage} className="h-full object-contain" />
                    </div>
                  </div>
                ) : (
                  /* CHẾ ĐỘ CHỈNH SỬA TƯƠNG TÁC (SVG) */
                  <div className="relative">
                    <img ref={imgRef} src={preview} className="max-h-[82vh] block" draggable={false}/>
                    
                    {points && (
                      <svg viewBox={`0 0 ${origDim.w} ${origDim.h}`} className="absolute top-0 left-0 w-full h-full pointer-events-none">
                        {/* Đường nối S-N-A-B */}
                        <g stroke="#00ff00" strokeWidth={origDim.w * 0.003} strokeOpacity="0.6">
                          <line x1={points.S.x} y1={points.S.y} x2={points.N.x} y2={points.N.y} />
                          <line x1={points.N.x} y1={points.N.y} x2={points.A.x} y2={points.A.y} />
                          <line x1={points.N.x} y1={points.N.y} x2={points.B.x} y2={points.B.y} />
                        </g>
                        {/* Điểm đỏ kéo thả */}
                        {Object.entries(points).map(([name, pos]: [string, any]) => (
                          <g key={name} className="pointer-events-auto cursor-move" onMouseDown={() => setDraggingPoint(name)}>
                            <circle cx={pos.x} cy={pos.y} r={origDim.w * 0.009} fill="#ef4444" stroke="white" strokeWidth={origDim.w * 0.002} />
                            <text x={pos.x + 15} y={pos.y - 15} fill="yellow" fontSize={origDim.w * 0.024} fontWeight="bold" className="drop-shadow-lg">{name}</text>
                          </g>
                        ))}
                      </svg>
                    )}
                  </div>
                )}
                
                {/* Lớp phủ Loading khi đang Morphing hoặc AI Analysis */}
                {loading && (
                   <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center backdrop-blur-sm z-50">
                      <Loader2 size={50} className="text-blue-500 animate-spin mb-4"/>
                      <p className="text-white text-[10px] font-bold tracking-[0.4em] uppercase">Đang xử lý dữ liệu hình ảnh...</p>
                   </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrthoSimulatorPage;