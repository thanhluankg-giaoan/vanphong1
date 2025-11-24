import React, { useState } from 'react';
import { ArrowLeft, Sparkles, Edit3, MessageSquare, Building2, RotateCcw } from 'lucide-react';
import { generateDocumentContent } from '../services/geminiService';

interface StepContextProps {
  templateContent: string;
  templateType: string;
  onBack: () => void;
  onGenerate: (generatedContent: string, title: string) => void;
}

const StepContext: React.FC<StepContextProps> = ({ templateContent, templateType, onBack, onGenerate }) => {
  const [topic, setTopic] = useState('');
  const [tone, setTone] = useState('Chuyên nghiệp, trang trọng');
  const [notes, setNotes] = useState('');
  const [parentOrgName, setParentOrgName] = useState('UBND XÃ VĨNH HÒA');
  const [orgName, setOrgName] = useState('TRƯỜNG TIỂU HỌC THẠNH YÊN 1');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!topic.trim()) return;

    setIsGenerating(true);
    try {
      const content = await generateDocumentContent(
        templateContent, 
        topic, 
        tone, 
        notes,
        parentOrgName,
        orgName
      );
      onGenerate(content, topic);
    } catch (error) {
      alert("Có lỗi xảy ra khi tạo văn bản. Vui lòng thử lại.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleResetInput = () => {
    setTopic('');
    setNotes('');
    setTone('Chuyên nghiệp, trang trọng');
    // We don't reset Organization names as they are likely to remain constant
  };

  return (
    <div className="w-full max-w-3xl mx-auto bg-white/80 backdrop-blur-xl rounded-2xl shadow-2xl shadow-blue-100/50 border border-white p-8 animate-float">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
          <span className="bg-gradient-to-br from-blue-500 to-cyan-500 text-white w-10 h-10 rounded-xl flex items-center justify-center text-lg shadow-md">2</span>
          Nhập thông tin chi tiết
        </h2>
        <p className="text-slate-500 mt-2 ml-13 pl-12">
          AI đã nhận diện mẫu: <span className="font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">{templateType}</span>. Hãy cung cấp thông tin để AI điền vào.
        </p>
      </div>

      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-blue-500" />
              Cơ quan cấp trên
            </label>
            <input
              type="text"
              className="w-full p-3.5 border border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-400 outline-none uppercase bg-white/50 text-slate-800 transition-all"
              placeholder="VD: UBND HUYỆN..."
              value={parentOrgName}
              onChange={(e) => setParentOrgName(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-blue-500" />
              Cơ quan ban hành
            </label>
            <input
              type="text"
              className="w-full p-3.5 border border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-400 outline-none uppercase bg-white/50 text-slate-800 transition-all"
              placeholder="VD: TRƯỜNG..."
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
            <Edit3 className="w-4 h-4 text-blue-500" />
            Chủ đề văn bản / Nội dung chính
          </label>
          <input
            type="text"
            className="w-full p-3.5 border border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-400 outline-none bg-white/50 text-slate-800 transition-all font-medium"
            placeholder="Ví dụ: Báo cáo doanh số tháng 3/2024, Kế hoạch team building..."
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-blue-500" />
            Giọng văn (Tone & Style)
          </label>
          <select
            className="w-full p-3.5 border border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-400 outline-none bg-white/50 text-slate-800 transition-all cursor-pointer"
            value={tone}
            onChange={(e) => setTone(e.target.value)}
          >
            <option>Chuyên nghiệp, trang trọng (Corporate)</option>
            <option>Thân thiện, cởi mở (Friendly)</option>
            <option>Ngắn gọn, súc tích (Concise)</option>
            <option>Thuyết phục, bán hàng (Persuasive)</option>
            <option>Hành chính, nghiêm túc (Formal)</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-700 mb-2">
            Ghi chú thêm cho AI (Tùy chọn)
          </label>
          <textarea
            className="w-full h-32 p-3.5 border border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-400 outline-none resize-none bg-white/50 text-slate-800 transition-all"
            placeholder="Ví dụ: Nhấn mạnh vào sự tăng trưởng 20%, thêm phần đề xuất ngân sách..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          ></textarea>
        </div>
      </div>

      <div className="flex justify-between mt-10 pt-6 border-t border-gray-100">
        <div className="flex gap-3">
          <button
            onClick={onBack}
            className="flex items-center gap-2 px-6 py-3 rounded-xl text-slate-600 hover:bg-slate-100 font-medium transition-all border border-transparent hover:border-slate-200"
          >
            <ArrowLeft className="w-5 h-5" />
            Quay lại
          </button>
          <button
            onClick={handleResetInput}
            className="flex items-center gap-2 px-4 py-3 rounded-xl text-slate-500 hover:bg-red-50 hover:text-red-600 font-medium transition-all border border-transparent hover:border-red-100"
            title="Xóa nội dung đã nhập"
          >
            <RotateCcw className="w-5 h-5" />
            Làm mới
          </button>
        </div>

        <button
          onClick={handleGenerate}
          disabled={isGenerating || !topic.trim()}
          className={`flex items-center gap-2 px-8 py-3 rounded-xl text-white font-bold text-sm tracking-wide transition-all duration-300 transform hover:-translate-y-0.5 shadow-lg ${
            isGenerating || !topic.trim()
              ? 'bg-slate-300 cursor-not-allowed'
              : 'bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 shadow-indigo-200 hover:shadow-indigo-300'
          }`}
        >
          {isGenerating ? (
            <>
              <Sparkles className="w-5 h-5 animate-pulse" />
              AI đang viết...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              Draft & Preview
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default StepContext;