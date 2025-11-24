import React, { useState, useRef, useEffect } from 'react';
import { 
  ArrowLeft, Download, RefreshCw, FileCheck, Copy, Check, Pencil, Printer,
  AlignLeft, AlignCenter, AlignRight, AlignJustify, Bold, Italic, Underline
} from 'lucide-react';
import { downloadAsDoc } from '../utils/docGenerator';

interface StepPreviewProps {
  content: string;
  title: string;
  onBack: () => void;
  onReset: () => void;
}

const StepPreview: React.FC<StepPreviewProps> = ({ content, title, onBack, onReset }) => {
  const [copied, setCopied] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);

  // Initialize content safely to allow editing without re-render overwrites
  useEffect(() => {
    if (previewRef.current) {
      previewRef.current.innerHTML = content;
    }
  }, [content]);

  const handleCopy = () => {
    if (previewRef.current) {
      const textContent = previewRef.current.innerText || "";
      navigator.clipboard.writeText(textContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    if (previewRef.current) {
      downloadAsDoc(previewRef.current.innerHTML, title || "van-ban-ai");
    }
  };

  const handlePrint = () => {
    const printContent = previewRef.current?.innerHTML;
    const printWindow = window.open('', '', 'height=600,width=800');
    if (printWindow && printContent) {
      printWindow.document.write('<html><head><title>In văn bản</title>');
      printWindow.document.write(`
        <style>
          @page { size: A4; margin: 2cm 1.5cm 2cm 3cm; }
          body { font-family: "Times New Roman", serif; font-size: 14pt; line-height: 1.5; }
          table { width: 100%; border-collapse: collapse; }
          td { vertical-align: top; }
          .print-container { padding: 0; }
        </style>
      `);
      printWindow.document.write('</head><body>');
      printWindow.document.write(printContent);
      printWindow.document.write('</body></html>');
      printWindow.document.close();
      printWindow.print();
    }
  };

  const applyFormat = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    // Refocus to keep the selection active or allow immediate typing
    if (previewRef.current) {
      previewRef.current.focus();
    }
  };

  const ToolbarButton = ({ icon: Icon, command, title }: { icon: any, command: string, title: string }) => (
    <button
      onMouseDown={(e) => {
        e.preventDefault(); // Prevent losing focus from the editor
        applyFormat(command);
      }}
      className="p-2 hover:bg-blue-50 rounded text-slate-600 hover:text-blue-600 transition-colors"
      title={title}
    >
      <Icon className="w-4 h-4" />
    </button>
  );

  return (
    <div className="w-full max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
            <span className="bg-gradient-to-br from-green-500 to-emerald-500 text-white w-10 h-10 rounded-xl flex items-center justify-center text-lg shadow-md">3</span>
            Xem trước & Tải xuống
          </h2>
          <p className="text-slate-500 text-sm mt-2 pl-13">
            Chuẩn thể thức <b>NĐ 30/2020/NĐ-CP</b>. Nhấn vào văn bản để chỉnh sửa trực tiếp.
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-5 py-2.5 bg-white/80 border border-white text-slate-700 rounded-xl hover:bg-white shadow-sm hover:shadow-md transition-all text-sm font-bold backdrop-blur-sm"
          >
            <Printer className="w-4 h-4 text-slate-500" />
            In văn bản
          </button>
          <button
            onClick={handleDownload}
            className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl hover:from-blue-700 hover:to-cyan-700 shadow-lg hover:shadow-blue-300/50 transition-all text-sm font-bold"
          >
            <Download className="w-4 h-4" />
            Tải file .doc
          </button>
        </div>
      </div>

      <div className="bg-white/40 backdrop-blur-xl rounded-2xl shadow-2xl shadow-blue-100/50 border border-white/60 overflow-hidden flex flex-col lg:flex-row min-h-[600px]">
        {/* Document Preview Area - A4 representation */}
        <div className="flex-1 bg-slate-50/50 p-4 md:p-8 overflow-y-auto max-h-[850px] flex flex-col items-center relative group">
          
          {/* Formatting Toolbar */}
          <div className="sticky top-2 z-20 mb-6 bg-white/90 backdrop-blur-md px-4 py-2 rounded-xl shadow-sm border border-gray-200 flex gap-2 items-center transition-all opacity-90 hover:opacity-100 hover:shadow-md">
             <div className="flex gap-1 border-r border-gray-200 pr-2">
                <ToolbarButton icon={Bold} command="bold" title="In đậm (Ctrl+B)" />
                <ToolbarButton icon={Italic} command="italic" title="In nghiêng (Ctrl+I)" />
                <ToolbarButton icon={Underline} command="underline" title="Gạch chân (Ctrl+U)" />
             </div>
             <div className="flex gap-1">
                <ToolbarButton icon={AlignLeft} command="justifyLeft" title="Căn trái" />
                <ToolbarButton icon={AlignCenter} command="justifyCenter" title="Căn giữa" />
                <ToolbarButton icon={AlignRight} command="justifyRight" title="Căn phải" />
                <ToolbarButton icon={AlignJustify} command="justifyFull" title="Căn đều 2 bên" />
             </div>
             <div className="ml-3 text-xs text-slate-400 border-l border-gray-200 pl-3 hidden sm:block font-medium">
               Bôi đen văn bản để áp dụng
             </div>
          </div>

          {/* A4 Page Container */}
          <div 
            ref={previewRef}
            contentEditable={true}
            suppressContentEditableWarning={true}
            className="bg-white shadow-xl w-[210mm] min-h-[297mm] text-black outline-none focus:ring-4 focus:ring-blue-200/50 transition-shadow mx-auto rounded-sm"
            style={{ 
              // CSS margins match ND30/2020: Top 20mm, Bottom 20mm, Left 30mm, Right 15mm
              paddingTop: '20mm',
              paddingBottom: '20mm',
              paddingLeft: '30mm',
              paddingRight: '15mm',
              fontFamily: '"Times New Roman", Times, serif',
              fontSize: '14pt',
              lineHeight: '1.5',
              boxSizing: 'border-box' 
            }}
          >
             {/* Content injected via useEffect */}
          </div>
        </div>

        {/* Sidebar Actions */}
        <div className="w-full lg:w-80 bg-white/60 backdrop-blur-lg border-l border-white/50 p-6 flex flex-col gap-4">
            <div className="mb-4">
                <h3 className="font-bold text-slate-800 flex items-center gap-2 mb-2">
                    <FileCheck className="w-5 h-5 text-green-500" />
                    Trạng thái
                </h3>
                <p className="text-sm text-slate-500">
                  Văn bản đã được định dạng chuẩn.
                </p>
                <div className="mt-4 p-4 bg-blue-50/80 rounded-xl border border-blue-100">
                  <h4 className="text-xs font-bold text-blue-800 uppercase mb-2">Thông số định dạng</h4>
                  <ul className="text-xs text-blue-700 space-y-1.5 font-medium">
                    <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 bg-blue-400 rounded-full"></span>Font: Times New Roman</li>
                    <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 bg-blue-400 rounded-full"></span>Size: 13-14pt</li>
                    <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 bg-blue-400 rounded-full"></span>Lề trái: 3cm</li>
                    <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 bg-blue-400 rounded-full"></span>Lề phải: 1.5cm</li>
                    <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 bg-blue-400 rounded-full"></span>Lề trên/dưới: 2cm</li>
                  </ul>
                </div>
            </div>
            
            <button
              onClick={handleCopy}
              className="flex items-center gap-2 w-full px-4 py-3 bg-white border border-blue-100 text-slate-700 rounded-xl hover:bg-blue-50 hover:border-blue-200 transition-all text-sm font-bold justify-center shadow-sm"
            >
              {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4 text-blue-500" />}
              {copied ? "Đã sao chép" : "Sao chép nội dung"}
            </button>

            <div className="flex-grow"></div>
            
            <hr className="border-slate-200 my-2" />

            <button 
                onClick={onBack}
                className="w-full text-left px-4 py-3 rounded-xl hover:bg-white/80 text-sm text-slate-600 font-bold transition-colors flex items-center gap-3 group"
            >
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                Quay lại sửa thông tin
            </button>

            <button 
                onClick={onReset}
                className="w-full text-left px-4 py-3 rounded-xl hover:bg-red-50 text-sm text-red-600 font-bold transition-colors flex items-center gap-3"
            >
                <RefreshCw className="w-4 h-4" />
                Tạo văn bản mới
            </button>
        </div>
      </div>
    </div>
  );
};

export default StepPreview;