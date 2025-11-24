import React, { useState, useRef } from 'react';
import { FileText, Upload, Clipboard, ArrowRight, AlertCircle, FileType } from 'lucide-react';
import { analyzeTemplateContent } from '../services/geminiService';
// @ts-ignore
import mammoth from 'mammoth';
// @ts-ignore
import * as pdfjsLib from 'pdfjs-dist';

// Initialize PDF.js with fallback for different module structures
const pdfjs = (pdfjsLib as any).default || pdfjsLib;

// Fix: Use a classic script (non-module) for the worker to ensure compatibility 
// with the browser's default Worker implementation.
if (pdfjs && pdfjs.GlobalWorkerOptions) {
  pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;
}

interface StepUploadProps {
  onNext: (templateContent: string, templateType: string) => void;
}

const StepUpload: React.FC<StepUploadProps> = ({ onNext }) => {
  const [text, setText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const extractPdfText = async (file: File): Promise<string> => {
    try {
      const arrayBuffer = await file.arrayBuffer();
      // Use the resolved pdfjs object
      const loadingTask = pdfjs.getDocument({ data: arrayBuffer });
      const pdf = await loadingTask.promise;
      let fullText = '';

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map((item: any) => item.str).join(' ');
        fullText += `--- Trang ${i} ---\n${pageText}\n\n`;
      }
      return fullText;
    } catch (e) {
      console.error("PDF extraction error:", e);
      throw new Error("Không thể đọc nội dung file PDF. Vui lòng kiểm tra lại file.");
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      // Handle .docx (Modern Word)
      if (file.name.endsWith('.docx')) {
        const arrayBuffer = await file.arrayBuffer();
        const result = await mammoth.extractRawText({ arrayBuffer });
        setText(result.value);
        if (result.messages.length > 0) {
           console.log("Mammoth messages:", result.messages);
        }
        return;
      } 
      
      // Handle .doc (Legacy Word)
      if (file.name.endsWith('.doc')) {
         setError("Hệ thống khuyến nghị sử dụng file .docx hoặc .pdf để AI đọc nội dung chính xác nhất. File .doc cũ có thể gặp lỗi định dạng.");
         return;
      }

      // Handle .pdf
      if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
         const pdfText = await extractPdfText(file);
         setText(pdfText);
         return;
      }

      // Handle Text / Markdown
      if (file.type === 'text/plain' || file.name.endsWith('.md') || file.name.endsWith('.txt')) {
        const textContent = await file.text();
        setText(textContent);
      } else {
        setError("Định dạng file không được hỗ trợ. Vui lòng dùng .docx, .pdf, .txt hoặc .md");
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Không thể đọc file. Vui lòng thử lại hoặc copy nội dung thủ công.");
    }
  };

  const handleNext = async () => {
    if (!text.trim()) {
      setError("Vui lòng nhập nội dung mẫu hoặc tải file lên.");
      return;
    }

    setIsAnalyzing(true);
    try {
      const type = await analyzeTemplateContent(text);
      onNext(text, type);
    } catch (e) {
      setError("Có lỗi xảy ra khi phân tích mẫu.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto bg-white/80 backdrop-blur-xl rounded-2xl shadow-2xl shadow-blue-100/50 border border-white p-8 animate-float">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
          <span className="bg-gradient-to-br from-blue-500 to-cyan-500 text-white w-10 h-10 rounded-xl flex items-center justify-center text-lg shadow-md">1</span>
          Tải lên mẫu văn bản
        </h2>
        <p className="text-slate-500 mt-2 ml-13 pl-12">
          Cung cấp file mẫu (.docx, .pdf, .txt) hoặc dán nội dung văn bản bạn muốn sử dụng.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Upload Box */}
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-blue-200 bg-blue-50/50 rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer hover:bg-blue-50 hover:border-blue-400 transition-all duration-300 h-52 group"
        >
          <div className="bg-white p-4 rounded-full mb-4 shadow-sm group-hover:shadow-md group-hover:scale-110 transition-all">
            <Upload className="w-8 h-8 text-blue-500" />
          </div>
          <p className="text-sm font-bold text-slate-700">Nhấn để tải file lên</p>
          <p className="text-xs text-slate-400 mt-1 text-center">Hỗ trợ Word (.docx), PDF (.pdf), .txt</p>
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept=".docx,.doc,.pdf,.txt,.md"
            onChange={handleFileUpload}
          />
        </div>

        {/* Quick Paste or Info */}
        <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-6 h-52 flex flex-col justify-center border border-blue-100">
          <h3 className="font-bold text-blue-800 mb-3 flex items-center gap-2 text-lg">
            <FileText className="w-5 h-5" />
            Mẹo sử dụng
          </h3>
          <ul className="text-sm text-slate-700 space-y-3 list-disc list-inside">
            <li>Ưu tiên sử dụng file <strong>.docx</strong> hoặc <strong>.pdf</strong> để giữ cấu trúc.</li>
            <li>Bạn có thể dán trực tiếp nội dung vào ô bên dưới.</li>
            <li>AI sẽ tự động nhận diện loại văn bản.</li>
          </ul>
        </div>
      </div>

      <div className="mb-8">
        <label className="block text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
          <Clipboard className="w-4 h-4 text-blue-500" />
          Nội dung mẫu (Preview)
        </label>
        <textarea
          className="w-full h-48 p-4 border border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-400 outline-none resize-none text-sm font-mono bg-white/50 text-slate-700 shadow-inner"
          placeholder="Nội dung từ file tải lên sẽ xuất hiện ở đây..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        ></textarea>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-xl flex items-center gap-3 text-sm border border-red-100 shadow-sm">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex justify-end">
        <button
          onClick={handleNext}
          disabled={isAnalyzing}
          className={`flex items-center gap-2 px-8 py-3.5 rounded-xl text-white font-bold text-sm tracking-wide transition-all duration-300 transform hover:-translate-y-0.5 ${
            isAnalyzing 
              ? 'bg-slate-300 cursor-not-allowed' 
              : 'bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 shadow-lg hover:shadow-blue-300/50'
          }`}
        >
          {isAnalyzing ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Đang phân tích...
            </>
          ) : (
            <>
              Tiếp tục
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default StepUpload;