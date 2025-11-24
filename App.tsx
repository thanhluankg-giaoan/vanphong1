import React, { useState, useEffect } from 'react';
import { Briefcase, RefreshCw, Cloud, ArrowRight, Lock, Key, Save } from 'lucide-react';
import { AppStep } from './types';
import StepUpload from './components/StepUpload';
import StepContext from './components/StepContext';
import StepPreview from './components/StepPreview';

const App: React.FC = () => {
  const [hasApiKey, setHasApiKey] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [currentStep, setCurrentStep] = useState<AppStep>(AppStep.UPLOAD);
  
  // State to hold data across steps
  const [templateContent, setTemplateContent] = useState<string>('');
  const [templateType, setTemplateType] = useState<string>('');
  const [generatedContent, setGeneratedContent] = useState<string>('');
  const [documentTitle, setDocumentTitle] = useState<string>('');

  useEffect(() => {
    const storedKey = localStorage.getItem('gemini_api_key');
    if (storedKey) {
      setHasApiKey(true);
    }
  }, []);

  const handleSaveKey = () => {
    if (apiKeyInput.trim()) {
      localStorage.setItem('gemini_api_key', apiKeyInput.trim());
      setHasApiKey(true);
    }
  };

  const handleChangeKey = () => {
    localStorage.removeItem('gemini_api_key');
    setHasApiKey(false);
    setApiKeyInput('');
    resetApp();
  };

  const handleTemplateUpload = (content: string, type: string) => {
    setTemplateContent(content);
    setTemplateType(type);
    setCurrentStep(AppStep.CONTEXT);
  };

  const handleDocumentGeneration = (content: string, title: string) => {
    setGeneratedContent(content);
    setDocumentTitle(title);
    setCurrentStep(AppStep.PREVIEW);
  };

  const resetApp = () => {
    setTemplateContent('');
    setTemplateType('');
    setGeneratedContent('');
    setDocumentTitle('');
    setCurrentStep(AppStep.UPLOAD);
  };

  if (!hasApiKey) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-100 via-blue-50 to-indigo-100 flex items-center justify-center p-4 relative overflow-hidden">
        {/* Decorative Blobs */}
        <div className="absolute top-10 left-10 w-72 h-72 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
        <div className="absolute bottom-10 right-10 w-72 h-72 bg-cyan-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>

        <div className="bg-white/80 backdrop-blur-2xl p-10 rounded-3xl shadow-2xl border border-white max-w-md w-full relative z-10 text-center">
          <div className="bg-gradient-to-br from-blue-500 to-cyan-500 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-blue-200 transform rotate-3">
            <Lock className="w-10 h-10 text-white" />
          </div>
          
          <h1 className="text-2xl font-bold text-slate-800 mb-2 uppercase tracking-wide">Đăng nhập hệ thống</h1>
          <p className="text-slate-500 mb-6 leading-relaxed">
            Vui lòng nhập mã Gemini API Key để kích hoạt trợ lý văn phòng.
          </p>

          <div className="mb-6 text-left">
             <label className="block text-xs font-bold text-slate-600 uppercase mb-2 pl-1">API Key</label>
             <input 
                type="password"
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                placeholder="Nhập khóa API của bạn..."
                className="w-full p-4 rounded-xl bg-white border border-blue-100 focus:ring-4 focus:ring-blue-100 focus:border-blue-400 outline-none text-slate-700 transition-all shadow-inner"
             />
          </div>

          <button
            onClick={handleSaveKey}
            disabled={!apiKeyInput.trim()}
            className={`w-full font-bold py-4 px-6 rounded-xl shadow-xl transition-all transform flex items-center justify-center gap-3 group ${
              !apiKeyInput.trim() 
                ? 'bg-slate-300 cursor-not-allowed text-slate-500' 
                : 'bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white hover:shadow-blue-300/50 hover:-translate-y-1'
            }`}
          >
            <Save className="w-5 h-5" />
            Lưu & Bắt đầu
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
          
          <div className="mt-6 text-xs text-slate-500">
             <p>
               Chưa có API Key? <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="text-blue-600 hover:underline font-semibold">Lấy mã tại đây</a>
             </p>
             <p className="mt-1 text-slate-400">Mã của bạn sẽ được lưu an toàn trong trình duyệt.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col selection:bg-sky-200 selection:text-blue-900">
      {/* Header - Glass Effect */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-white/70 border-b border-white/50 shadow-sm transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between relative">
          {/* Left: App Icon (Small) */}
          <div className="flex items-center gap-3 z-10">
            <div className="bg-blue-50 p-1.5 rounded-lg border border-blue-100">
              <Briefcase className="w-5 h-5 text-blue-500" />
            </div>
          </div>
          
          {/* Center: Title with Logo (Always visible now) */}
          <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full pointer-events-none flex justify-center">
             <div className="flex items-center gap-3 bg-white/40 backdrop-blur-sm px-4 py-1.5 rounded-2xl border border-white/60 shadow-sm transition-all hover:bg-white/60">
                <img 
                  src="https://cdn-icons-png.flaticon.com/512/3135/3135768.png" 
                  alt="Logo Trường" 
                  className="h-10 w-10 object-contain drop-shadow-sm"
                />
                <div className="flex flex-col items-start">
                  <h1 className="text-lg font-bold text-slate-800 tracking-tight uppercase leading-none">TRỢ LÝ VĂN PHÒNG</h1>
                  <p className="text-[10px] text-blue-600 font-bold tracking-wider uppercase mt-0.5">TRƯỜNG TIỂU HỌC THẠNH YÊN 1</p>
                </div>
             </div>
          </div>
          
          {/* Right: Actions */}
          <div className="flex items-center gap-2 md:gap-4 z-10">
             <button 
              onClick={handleChangeKey}
              className="flex items-center gap-2 text-xs font-bold text-blue-600 hover:text-blue-700 hover:bg-blue-50 px-3 py-2 rounded-xl transition-all border border-blue-100 bg-blue-50/50"
              title="Đổi khóa API"
            >
              <Key className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Đổi mã API</span>
            </button>

            <button 
              onClick={resetApp}
              className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600 hover:bg-blue-50/80 px-3 py-2 rounded-xl transition-all"
              title="Làm mới toàn bộ ứng dụng"
            >
              <RefreshCw className="w-4 h-4" />
              <span className="hidden sm:inline">Làm mới</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow p-6 md:p-12 relative overflow-hidden flex flex-col">
        {/* Decorative Background Elements */}
        <div className="absolute top-20 left-10 w-64 h-64 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute top-20 right-10 w-64 h-64 bg-cyan-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        
        <div className="max-w-7xl mx-auto relative z-10 w-full flex-grow flex flex-col">
          
          {/* Progress Bar (Visual only) - Show on all steps except Upload to save space */}
          {currentStep !== AppStep.UPLOAD && (
             <div className="max-w-3xl mx-auto mb-10 animate-fade-in-up">
               <div className="flex items-center justify-between relative">
                 <div className="absolute left-0 top-1/2 transform -translate-y-1/2 w-full h-1 bg-blue-100 -z-10 rounded-full"></div>
                 
                 <div className={`flex flex-col items-center gap-2`}>
                   <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shadow-lg transition-all duration-500 bg-gradient-to-r from-blue-500 to-cyan-500 text-white scale-110`}>1</div>
                   <span className="text-xs font-bold text-slate-700 bg-white/50 px-2 py-1 rounded-lg backdrop-blur-sm">Chọn mẫu</span>
                 </div>
                 
                 <div className={`flex flex-col items-center gap-2`}>
                   <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shadow-lg transition-all duration-500 ${currentStep === AppStep.CONTEXT || currentStep === AppStep.PREVIEW ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white scale-110' : 'bg-white text-gray-400 border-2 border-gray-200'}`}>2</div>
                   <span className="text-xs font-bold text-slate-700 bg-white/50 px-2 py-1 rounded-lg backdrop-blur-sm">Nhập liệu</span>
                 </div>

                 <div className={`flex flex-col items-center gap-2`}>
                   <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shadow-lg transition-all duration-500 ${currentStep === AppStep.PREVIEW ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white scale-110' : 'bg-white text-gray-400 border-2 border-gray-200'}`}>3</div>
                   <span className="text-xs font-bold text-slate-700 bg-white/50 px-2 py-1 rounded-lg backdrop-blur-sm">Kết quả</span>
                 </div>
               </div>
             </div>
          )}

          {/* Step Rendering */}
          <div className="transition-all duration-500 ease-in-out flex-grow flex flex-col">
            {currentStep === AppStep.UPLOAD && (
              <div className="flex flex-col items-center justify-center py-8 animate-fade-in">
                 {/* HERO TITLE SECTION - Reduced size per user request */}
                 <div className="text-center mb-6 transform hover:scale-105 transition-transform duration-500 cursor-default">
                    <img 
                      src="https://cdn-icons-png.flaticon.com/512/3135/3135768.png" 
                      alt="Logo Trường" 
                      className="h-16 w-16 md:h-20 md:w-20 mx-auto mb-3 object-contain drop-shadow-lg"
                    />
                    <h1 className="text-2xl md:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-500 tracking-tighter drop-shadow-sm py-1">
                      TRỢ LÝ VĂN PHÒNG
                    </h1>
                    <p className="text-sm md:text-base text-slate-600 font-bold uppercase mt-1 tracking-widest">
                      TRƯỜNG TIỂU HỌC THẠNH YÊN 1
                    </p>
                 </div>
                 <StepUpload onNext={handleTemplateUpload} />
              </div>
            )}
            
            {currentStep === AppStep.CONTEXT && (
              <StepContext 
                templateContent={templateContent}
                templateType={templateType}
                onBack={() => setCurrentStep(AppStep.UPLOAD)}
                onGenerate={handleDocumentGeneration}
              />
            )}

            {currentStep === AppStep.PREVIEW && (
              <StepPreview 
                content={generatedContent} 
                title={documentTitle}
                onBack={() => setCurrentStep(AppStep.CONTEXT)}
                onReset={resetApp}
              />
            )}
          </div>

        </div>
      </main>

      <footer className="bg-white/50 border-t border-white/50 py-6 mt-auto backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 text-center flex flex-col items-center justify-center gap-2">
          <div className="flex items-center gap-2 text-slate-500 text-sm">
            <Cloud className="w-4 h-4 text-sky-400" />
            <span>Ứng dụng được hỗ trợ bởi Gemini AI & Google Cloud</span>
          </div>
          <p className="text-slate-400 text-xs">&copy; 2024 Văn Phòng AI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;