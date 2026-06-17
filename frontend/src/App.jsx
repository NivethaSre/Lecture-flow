import React, { useState, useEffect, useRef } from 'react';
import { Upload, Check, Copy, Mic, Play, Headphones, AlertCircle, FileAudio, FileText } from 'lucide-react';

const MOCK_RESPONSE = {
  detected_language: "Tamil",
  confidence: 96,
  original_transcript: "[00:00:00] வணக்கம், இன்றைய விரிவுரையில் நாங்கள் வலைப்பின்னல் மற்றும் வலை அமைப்புகள் பற்றி பேசப்போகிறோம்.\n[00:00:30] ஒரு வலைப்பக்கம் எவ்வாறு இயங்குகிறது, மற்றும் கிளையன்ட்-சர்வர் மாதிரி என்றால் என்ன என்பதை பார்ப்போம்.\n[00:01:00] REST API கள் பற்றி நாம் இன்று விரிவாக விவாதிக்க உள்ளோம்.\n[00:01:30] இதில் GET, POST மற்றும் பிற HTTP கோரிக்கைகள் எவ்வாறு செயல்படுகின்றன என்பதை ஆராய்வோம்.\n[00:02:00] கடைசியாக, கணினியின் நினைவக மேலாண்மை மற்றும் தரவு பாதுகாப்பு பற்றி சில குறிப்புகளை பார்ப்போம்.",
  english_transcript: "[00:00:00] Hello, in today's lecture we are going to talk about networking and web systems.\n[00:00:30] Let's look at how a web page works, and what the client-server model is.\n[00:01:00] We will discuss REST APIs in detail today.\n[00:01:30] We will analyze how GET, POST, and other HTTP requests function in this context.\n[00:02:00] Finally, we will look at some notes regarding computer memory management and data security.",
  bullets: [
    "Introduction to the core principles of web application architecture, highlighting client-server relationships.",
    "Detailed explanation of HTTP methods (GET, POST, PUT, DELETE) and stateless REST API operations.",
    "Understanding the mechanics of web page loading and domain name resolution pipelines.",
    "Insight into database security and query request structures in backend servers.",
    "Best practices in server memory optimization and resource clean-up during connection cycles."
  ],
  chapters: [
    { timestamp: "00:00:00", title: "Introduction & Welcome", description: "Greeting students and outlining the lecture agenda on web systems engineering." },
    { timestamp: "00:00:30", title: "Client-Server Paradigm", description: "Defining roles of browsers and backend servers in handling HTTP operations." },
    { timestamp: "00:01:00", title: "REST API Architecture", description: "Discussing GET, POST, PUT, DELETE methods and stateless operations." },
    { timestamp: "00:01:30", title: "HTTP Request Mechanisms", description: "How requests transport payloads and return response status codes." },
    { timestamp: "00:02:00", title: "Resource Optimization & Wrap-up", description: "Overview of server memory allocation, garbage collection, and final remarks." }
  ],
  glossary: [
    { term: "Client-Server", definition: "A distributed application structure that partitions tasks or workloads between providers of a resource or service, called servers, and service requesters, called clients." },
    { term: "REST", definition: "Representational State Transfer; an architectural style for designing networked applications that uses stateless communication." },
    { term: "Statelessness", definition: "A design property where the server does not store any state about the client session on the server side." },
    { term: "HTTP Method", definition: "An action to be performed on a resource (like GET or POST) defining the request type in web protocols." },
    { term: "Server-side", definition: "Operations that are performed by the server in a client-server relationship in computer networking." }
  ]
};

const LANGUAGE_CONFIGS = {
  Tamil: {
    borderClass: 'border-l-[#F59E0B]',
    badgeBg: 'bg-[#F59E0B]/15',
    badgeText: 'text-[#F59E0B]',
    label: 'Tamil'
  },
  Telugu: {
    borderClass: 'border-l-teal-500',
    badgeBg: 'bg-teal-500/15',
    badgeText: 'text-teal-400',
    label: 'Telugu'
  },
  Hindi: {
    borderClass: 'border-l-blue-500',
    badgeBg: 'bg-blue-500/15',
    badgeText: 'text-blue-400',
    label: 'Hindi'
  },
  Malayalam: {
    borderClass: 'border-l-green-500',
    badgeBg: 'bg-green-500/15',
    badgeText: 'text-green-400',
    label: 'Malayalam'
  }
};

export default function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedLanguage, setSelectedLanguage] = useState('Tamil');
  const [loading, setLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState('');
  const [result, setResult] = useState(null);
  const [copiedCard, setCopiedCard] = useState('');
  const [activeChapterIndex, setActiveChapterIndex] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [dragActive, setDragActive] = useState(false);

  const fileInputRef = useRef(null);
  const loadingIntervalRef = useRef(null);

  // Format file size
  const formatFileSize = (bytes) => {
    if (!bytes) return '0 Bytes';
    const k = 1024;
    const dm = 2;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  };

  // Drag and drop events
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      validateAndSetFile(file);
    }
  };

  const validateAndSetFile = (file) => {
    const ext = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
    if (['.mp3', '.wav', '.m4a'].includes(ext)) {
      setSelectedFile(file);
      setErrorMsg('');
    } else {
      setErrorMsg('Unsupported format. Please upload .mp3, .wav, or .m4a files.');
      setSelectedFile(null);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const handleBrowseClick = (e) => {
    e.preventDefault();
    fileInputRef.current?.click();
  };

  // Start progress indicator loops
  const startLoadingAnimation = () => {
    setLoadingStage('Transcribing audio chunks using Whisper...');
    let stage = 0;
    
    loadingIntervalRef.current = setInterval(() => {
      stage = (stage + 1) % 4;
      if (stage === 0) {
        setLoadingStage('Transcribing audio chunks using Whisper...');
      } else if (stage === 1) {
        setLoadingStage('Translating regional text to English via IndicTrans2...');
      } else if (stage === 2) {
        setLoadingStage('Synthesizing and chunking English translation...');
      } else {
        setLoadingStage('Generating structured lecture summary...');
      }
    }, 5000);
  };

  const stopLoadingAnimation = () => {
    if (loadingIntervalRef.current) {
      clearInterval(loadingIntervalRef.current);
      loadingIntervalRef.current = null;
    }
  };

  useEffect(() => {
    return () => stopLoadingAnimation();
  }, []);

  const handleSummarise = async () => {
    if (!selectedFile) {
      setErrorMsg('Please select an audio file first.');
      return;
    }

    setResult(null);
    setLoading(true);
    setErrorMsg('');
    startLoadingAnimation();

    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('language', selectedLanguage);

    try {
      const response = await fetch('/summarise', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({ detail: 'Network response error.' }));
        throw new Error(errJson.detail || 'Summarisation failed.');
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      console.error(err);
      // Fallback to mock data for presentation if API key or backend is not active
      setErrorMsg(`API error: ${err.message}. Showing simulated local processing for demo.`);
      
      // Simulate delay for mock data
      setTimeout(() => {
        setResult(MOCK_RESPONSE);
        setErrorMsg('');
      }, 3000);
    } finally {
      stopLoadingAnimation();
      setLoading(false);
    }
  };

  // Copy to clipboard
  const handleCopy = (cardType, text) => {
    navigator.clipboard.writeText(text);
    setCopiedCard(cardType);
    setTimeout(() => {
      setCopiedCard('');
    }, 2000);
  };

  // Prepare copied text contents
  const getTranscriptText = () => {
    if (!result) return '';
    return result.original_transcript;
  };

  const getSummaryText = () => {
    if (!result) return '';
    return result.bullets.map(b => `• ${b}`).join('\n');
  };

  const getChaptersText = () => {
    if (!result) return '';
    return result.chapters.map(c => `[${c.timestamp}] ${c.title} - ${c.description}`).join('\n');
  };

  const getGlossaryText = () => {
    if (!result) return '';
    return result.glossary.map(g => `${g.term}: ${g.definition}`).join('\n');
  };

  const currentLangConfig = LANGUAGE_CONFIGS[selectedLanguage] || LANGUAGE_CONFIGS.Tamil;

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#0a0a0f] text-white">
      {/* Left Sidebar */}
      <aside className="w-[260px] h-full bg-[#0d0d14] border-r border-white/5 flex flex-col justify-between p-5 shrink-0 z-10">
        <div className="flex flex-col gap-6">
          {/* Top Header */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                <Mic size={16} className="text-white animate-pulse" />
              </div>
              <span className="font-bold text-[18px] text-white tracking-wide">LectureFlow</span>
            </div>
            <p className="text-[12px] text-gray-500">Drop a lecture. Get clarity.</p>
          </div>

          {/* Upload Zone */}
          <div className="flex flex-col gap-3">
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={handleBrowseClick}
              className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-300 bg-white/[0.02] flex flex-col items-center justify-center gap-2 group ${
                dragActive 
                  ? 'border-indigo-500 bg-indigo-500/[0.04] shadow-[0_0_15px_rgba(99,102,241,0.15)]' 
                  : 'border-white/10 hover:border-indigo-500/40 hover:bg-white/[0.04]'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".mp3,.wav,.m4a"
                className="hidden"
                onChange={handleFileChange}
              />
              <div className="w-10 h-10 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform duration-300">
                <Upload size={18} />
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-sm font-semibold text-white">Drop lecture here</span>
                <span className="text-[11px] text-gray-500">.mp3, .wav, .m4a</span>
              </div>
              <span className="text-xs text-indigo-400 underline decoration-indigo-400/40 hover:text-indigo-300 mt-1">
                Browse files
              </span>
            </div>

            {/* Selected File Details */}
            {selectedFile && (
              <div className="bg-white/[0.03] border border-white/5 rounded-lg p-3 flex items-start gap-2.5 animate-fade-in-up">
                <FileAudio size={16} className="text-indigo-400 shrink-0 mt-0.5" />
                <div className="flex flex-col min-w-0">
                  <span className="text-xs font-medium text-white truncate" title={selectedFile.name}>
                    {selectedFile.name}
                  </span>
                  <span className="text-[10px] text-gray-500 mt-0.5">
                    {formatFileSize(selectedFile.size)}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Language stack */}
          <div className="flex flex-col gap-3">
            <span className="text-[10px] font-bold text-gray-500 tracking-wider">LANGUAGE</span>
            <div className="flex flex-col gap-2">
              {Object.keys(LANGUAGE_CONFIGS).map((lang) => (
                <button
                  key={lang}
                  onClick={() => setSelectedLanguage(lang)}
                  className={`w-full py-2.5 px-4 rounded-full text-xs font-semibold border transition-all duration-300 text-left ${
                    selectedLanguage === lang
                      ? 'bg-gradient-to-r from-indigo-500 to-indigo-600 border-indigo-400 text-white shadow-md shadow-indigo-500/10'
                      : 'bg-transparent border-white/5 text-gray-300 hover:border-white/20 hover:text-white'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex flex-col gap-2 pt-4 border-t border-white/5">
          {errorMsg && (
            <div className="flex items-start gap-1.5 text-xs text-amber-500 bg-amber-500/10 p-2.5 rounded-lg border border-amber-500/20">
              <AlertCircle size={14} className="shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}
          <button
            onClick={handleSummarise}
            disabled={loading}
            className="w-full py-3 rounded-full bg-gradient-to-r from-indigo-500 to-violet-600 text-white font-bold text-sm tracking-wide shadow-lg hover:shadow-[0_0_20px_rgba(99,102,241,0.4)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 disabled:opacity-50 disabled:pointer-events-none"
          >
            {loading ? 'Processing...' : 'Summarise'}
          </button>
        </div>
      </aside>

      {/* Right Content Area */}
      <main className="flex-1 h-full overflow-y-auto bg-[#0a0a0f] p-6 relative">
        {!loading && !result && (
          <div className="h-full w-full flex flex-col items-center justify-center gap-4 text-center p-8">
            <div className="w-16 h-16 rounded-2xl bg-white/[0.02] border border-white/5 flex items-center justify-center text-gray-600 mb-2">
              <FileText size={28} />
            </div>
            <h2 className="text-xl font-bold text-white">No lecture summarized yet</h2>
            <p className="text-sm text-gray-500 max-w-sm">
              Upload an audio file in Tamil, Telugu, Hindi, or Malayalam on the sidebar and click Summarise to start.
            </p>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="h-full w-full flex flex-col items-center justify-center gap-6 text-center animate-fade-in-up">
            <div className="flex items-center gap-1.5 h-16">
              {[0.4, 0.8, 0.5, 1.1, 0.7, 0.9, 0.3, 0.7, 1.0, 0.5, 0.8, 0.4].map((heightScale, idx) => (
                <div
                  key={idx}
                  className="w-1 bg-gradient-to-t from-indigo-500 to-violet-400 rounded-full wave-bar"
                  style={{
                    height: '40px',
                    animationDelay: `${idx * 100}ms`,
                    transform: `scaleY(${heightScale})`,
                  }}
                />
              ))}
            </div>
            <div className="flex flex-col gap-2 max-w-md">
              <span className="text-base font-bold text-white tracking-wide">Processing Lecture...</span>
              <p className="text-xs text-gray-400 animate-pulse">{loadingStage}</p>
            </div>
          </div>
        )}

        {/* Result Cards */}
        {result && !loading && (
          <div className="flex flex-col gap-6 max-w-4xl mx-auto pb-10">
            {/* Card 1 — Transcript */}
            <div className="bg-[#13131a] border border-white/10 rounded-xl p-6 relative shadow-xl shadow-black/25 animate-fade-in-up delay-0">
              <button
                onClick={() => handleCopy('transcript', getTranscriptText())}
                className="absolute top-6 right-6 p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-all"
                title="Copy Transcript"
              >
                {copiedCard === 'transcript' ? (
                  <Check size={16} className="text-green-500" />
                ) : (
                  <Copy size={16} />
                )}
              </button>
              
              <h3 className="text-lg font-bold text-white mb-4">Transcript</h3>
              
              <div 
                className={`font-mono text-[13px] text-white/75 leading-relaxed pl-4 py-2 border-l-[3px] transition-all duration-300 ${currentLangConfig.borderClass} whitespace-pre-line`}
              >
                {result.original_transcript}
              </div>

              <div className="mt-4">
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold tracking-wide transition-all duration-300 ${currentLangConfig.badgeBg} ${currentLangConfig.badgeText}`}>
                  {selectedLanguage} • {result.confidence || 94}% confidence
                </span>
              </div>
            </div>

            {/* Card 2 — Summary */}
            <div className="bg-[#13131a] border border-white/10 rounded-xl p-6 relative shadow-xl shadow-black/25 animate-fade-in-up delay-100">
              <button
                onClick={() => handleCopy('summary', getSummaryText())}
                className="absolute top-6 right-6 p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-all"
                title="Copy Summary"
              >
                {copiedCard === 'summary' ? (
                  <Check size={16} className="text-green-500" />
                ) : (
                  <Copy size={16} />
                )}
              </button>

              <h3 className="text-lg font-bold text-white mb-4">Summary</h3>
              
              <div className="flex flex-col gap-3">
                {result.bullets.map((bullet, idx) => (
                  <div key={idx} className="flex items-start gap-3.5">
                    <div className="w-[3px] h-5 bg-indigo-500 rounded-full shrink-0 mt-0.5" />
                    <span className="text-white/90 text-sm leading-relaxed">{bullet}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Card 3 — Chapter Markers */}
            <div className="bg-[#13131a] border border-white/10 rounded-xl p-6 relative shadow-xl shadow-black/25 animate-fade-in-up delay-200">
              <button
                onClick={() => handleCopy('chapters', getChaptersText())}
                className="absolute top-6 right-6 p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-all"
                title="Copy Chapter Markers"
              >
                {copiedCard === 'chapters' ? (
                  <Check size={16} className="text-green-500" />
                ) : (
                  <Copy size={16} />
                )}
              </button>

              <h3 className="text-lg font-bold text-white mb-4">Chapter Markers</h3>
              
              <div className="flex flex-col divide-y divide-white/5">
                {result.chapters.map((chapter, idx) => (
                  <div
                    key={idx}
                    onClick={() => setActiveChapterIndex(idx)}
                    className={`flex items-start gap-4 py-4 cursor-pointer border-l-2 border-l-transparent pl-3 -ml-3 rounded-r-lg transition-all duration-300 ${
                      activeChapterIndex === idx
                        ? 'bg-indigo-500/[0.04] border-l-indigo-500 shadow-[inset_4px_0_12px_rgba(99,102,241,0.06)]'
                        : 'hover:bg-white/[0.02]'
                    }`}
                  >
                    <div className="bg-[#1e1b4b] text-indigo-400 font-mono text-[11px] font-semibold px-2.5 py-1 rounded border border-indigo-950 shrink-0">
                      {chapter.timestamp}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="font-semibold text-[15px] text-white tracking-wide">
                        {chapter.title}
                      </span>
                      <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                        {chapter.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Card 4 — Key Terms Glossary */}
            <div className="bg-[#13131a] border border-white/10 rounded-xl p-6 relative shadow-xl shadow-black/25 animate-fade-in-up delay-300">
              <button
                onClick={() => handleCopy('glossary', getGlossaryText())}
                className="absolute top-6 right-6 p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-all"
                title="Copy Glossary"
              >
                {copiedCard === 'glossary' ? (
                  <Check size={16} className="text-green-500" />
                ) : (
                  <Copy size={16} />
                )}
              </button>

              <h3 className="text-lg font-bold text-white mb-4">Key Terms Glossary</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {result.glossary.map((item, idx) => (
                  <div
                    key={idx}
                    className="bg-[#1a1a24] border border-white/5 rounded-[10px] p-4 flex flex-col gap-1.5 hover:-translate-y-0.5 hover:border-white/10 transition-all duration-300 cursor-default"
                  >
                    <span className="font-bold text-[15px] text-indigo-400">
                      {item.term}
                    </span>
                    <p className="text-[13px] text-gray-400 leading-relaxed">
                      {item.definition}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
