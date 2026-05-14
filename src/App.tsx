/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Mic, 
  Send, 
  User, 
  Bot, 
  Volume2, 
  VolumeX, 
  Loader2, 
  AlertCircle,
  Play,
  Square,
  RefreshCw,
  LayoutDashboard,
  Settings,
  History,
  Sparkles
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { getGeminiInstance, GEMINI_MODEL } from './lib/gemini';
import { useSpeech } from './hooks/useSpeech';

interface Message {
  id: string;
  role: 'user' | 'ai';
  text: string;
  timestamp: number;
}

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'ai',
      text: "Hello! I'm your AI assistant. You can type or speak to me.",
      timestamp: Date.now()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  
  const chatEndRef = useRef<HTMLDivElement>(null);
  const { 
    isListening, 
    isSpeaking, 
    transcript, 
    error: speechError, 
    startListening, 
    stopListening, 
    speak, 
    stopSpeaking,
    clearTranscript,
    clearError: clearSpeechError
  } = useSpeech();

  // Scroll to bottom on new messages
  const scrollToBottom = useCallback(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading, scrollToBottom]);

  // Handle Speech Recognition Result
  useEffect(() => {
    if (transcript && !isListening) {
      handleSendMessage(transcript);
      clearTranscript();
    }
  }, [transcript, isListening]);

  const handleSendMessage = async (text: string) => {
    const messageText = text.trim();
    if (!messageText) return;

    // Clear errors
    setApiError(null);
    clearSpeechError();

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: messageText,
      timestamp: Date.now()
    };
    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);

    try {
      const ai = getGeminiInstance();
      
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: [
          {
            role: 'user',
            parts: [{ text: messageText }]
          }
        ]
      });

      const responseText = response.text || "I'm sorry, I couldn't generate a response.";
      
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'ai',
        text: responseText,
        timestamp: Date.now()
      };
      
      setMessages(prev => [...prev, aiMessage]);
      
      // Auto-speak the AI response
      speak(responseText);

    } catch (err: any) {
      console.error('Gemini API Error:', err);
      setApiError(err.message || "Failed to get AI response. Please check your API key.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleManualSend = () => {
    handleSendMessage(inputText);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleManualSend();
    }
  };

  return (
    <div className="flex h-screen w-full bg-slate-50 font-sans text-slate-900 overflow-hidden">
      {/* Sidebar - Professional Polish Style */}
      <aside className="w-64 bg-white border-r border-slate-200 hidden md:flex flex-col shrink-0">
        <div className="p-6 border-b border-slate-100">
          <div className="flex items-center gap-2 text-blue-600 font-bold text-xl tracking-tight">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-sm">
              <Mic size={18} />
            </div>
            VoiceText AI
          </div>
        </div>
        
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto custom-scrollbar">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-4 px-2">Recent Sessions</p>
          <div className="p-3 bg-slate-100 rounded-xl border border-slate-200 cursor-pointer transition-all hover:shadow-sm">
            <p className="text-sm font-medium text-slate-700 truncate">Current Conversation</p>
            <p className="text-[10px] text-slate-400 mt-1 font-bold uppercase tracking-tighter">Active now</p>
          </div>
          <div className="p-3 hover:bg-slate-50 rounded-xl cursor-not-allowed transition-colors opacity-60">
            <p className="text-sm font-medium text-slate-600 truncate">Previous Analysis</p>
            <p className="text-[10px] text-slate-400 mt-1">2 hours ago</p>
          </div>
          <div className="p-3 hover:bg-slate-50 rounded-xl cursor-not-allowed transition-colors opacity-60">
            <p className="text-sm font-medium text-slate-600 truncate">Meeting Summary</p>
            <p className="text-[10px] text-slate-400 mt-1">Yesterday</p>
          </div>
        </nav>

        <div className="p-4 border-t border-slate-100 space-y-4">
          <div className="flex items-center gap-3 px-2">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Gemini 2.0 Connected</span>
          </div>
          <div className="flex items-center gap-3 px-2 pt-2">
            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 text-xs font-bold ring-2 ring-white">HM</div>
            <div className="flex-1 overflow-hidden">
               <p className="text-xs font-semibold text-slate-700 truncate">User Account</p>
               <p className="text-[10px] text-slate-400 truncate">Standard Plan</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Areas */}
      <main className="flex-1 flex flex-col relative overflow-hidden bg-[#f8fafc]">
        {/* Header - Professional Polish Style */}
        <header className="h-16 border-b border-slate-200 bg-white/80 backdrop-blur-md px-8 flex items-center justify-between shadow-sm z-10 sticky top-0">
          <div>
            <h1 className="text-base font-semibold text-slate-800">AI Voice Assistant</h1>
          </div>
          <div className="flex items-center gap-6">
             <div className="hidden sm:flex items-center gap-4">
                <button className="text-xs font-bold text-slate-500 hover:text-slate-800 tracking-widest uppercase transition-colors">History</button>
                <button className="text-xs font-bold text-slate-500 hover:text-slate-800 tracking-widest uppercase transition-colors">Settings</button>
             </div>
             
             <div className="h-4 w-px bg-slate-200 mx-1"></div>

            {isSpeaking ? (
              <button 
                onClick={stopSpeaking}
                className="flex items-center gap-1.5 text-[10px] font-bold text-red-500 hover:text-red-600 tracking-widest uppercase"
                title="Stop Speaking"
              >
                <Square size={14} className="fill-current" /> STOP
              </button>
            ) : (
              <div className="p-2 text-slate-300">
                 <Volume2 size={18} />
              </div>
            )}
          </div>
        </header>

        {/* Chat Content */}
        <div className="flex-1 flex flex-col overflow-hidden relative">
          <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 custom-scrollbar pb-32">
            {/* Welcome Banner */}
            <div className="flex items-center justify-center mb-8">
               <div className="bg-blue-50 border border-blue-100 px-6 py-2.5 rounded-full shadow-sm">
                 <p className="text-xs text-blue-600 font-semibold tracking-tight flex items-center gap-2">
                   <Sparkles size={14} /> Hello! I’m your AI assistant. You can type or speak to me.
                 </p>
               </div>
            </div>

            {/* Error Messages */}
            <AnimatePresence>
              {(apiError || speechError) && (
                <motion.div 
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="p-4 bg-red-50 border border-red-200 rounded-2xl flex items-start gap-3 shadow-sm mx-auto max-w-2xl"
                >
                  <AlertCircle className="text-red-500 shrink-0 mt-0.5" size={20} />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-red-800">{apiError || speechError}</p>
                    <p className="text-xs text-red-600 mt-1">Check your Gemini API key in secrets if the error persists.</p>
                  </div>
                  <button 
                    onClick={() => { setApiError(null); clearSpeechError(); }}
                    className="text-red-400 hover:text-red-600 p-1"
                  >
                    <Square size={12} className="rotate-45" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[75%] flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  {msg.role === 'ai' && (
                    <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center shrink-0 mt-1 shadow-sm">
                      <Sparkles size={18} className="text-blue-600" />
                    </div>
                  )}
                  
                  <div className="space-y-1">
                    <div className={`px-5 py-3 rounded-2xl shadow-sm border ${
                      msg.role === 'user' 
                        ? 'bg-blue-600 text-white border-blue-500 rounded-br-[4px] shadow-md' 
                        : 'bg-white text-slate-800 border-slate-200 rounded-bl-[4px]'
                    }`}>
                      <div className={`prose prose-sm max-w-none prose-slate ${msg.role === 'user' ? 'text-white prose-invert' : ''}`}>
                        <ReactMarkdown>
                          {msg.text}
                        </ReactMarkdown>
                      </div>

                      {msg.role === 'ai' && (
                         <div className="flex items-center gap-4 mt-3 pt-3 border-t border-slate-50">
                            <button 
                              onClick={() => speak(msg.text)}
                              className="flex items-center gap-1.5 text-[10px] font-bold text-blue-600 hover:text-blue-700 tracking-widest uppercase transition-colors"
                            >
                              <Volume2 size={14} /> SPEAK
                            </button>
                            {isSpeaking && (
                              <button 
                                onClick={stopSpeaking}
                                className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 hover:text-red-500 tracking-widest uppercase transition-colors"
                              >
                                <Square size={14} /> STOP
                              </button>
                            )}
                         </div>
                      )}
                    </div>
                    
                    <div className={`flex items-center gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
            
            {isLoading && (
              <div className="flex justify-start items-center gap-4 px-12">
                <div className="flex items-center gap-2">
                  <div className="flex space-x-1 items-end h-3">
                    <motion.div animate={{ height: [4, 8, 4] }} transition={{ repeat: Infinity, duration: 0.6 }} className="w-1 bg-blue-300 rounded-full" />
                    <motion.div animate={{ height: [6, 12, 6] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }} className="w-1 bg-blue-400 rounded-full" />
                    <motion.div animate={{ height: [4, 8, 4] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }} className="w-1 bg-blue-300 rounded-full" />
                  </div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em]">Thinking...</p>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Floating Input Area - Professional Polish Style */}
          <div className="absolute bottom-0 left-0 right-0 p-6 bg-white border-t border-slate-200 flex items-center gap-4 shadow-[0_-4px_12px_rgba(0,0,0,0.03)] z-20">
            <button
              onClick={isListening ? stopListening : startListening}
              className={`h-12 w-12 rounded-full flex items-center justify-center transition-all border shrink-0 ${
                isListening 
                  ? 'bg-red-500 text-white border-red-400 shadow-lg shadow-red-500/20' 
                  : 'bg-red-50 text-red-500 border-red-100 hover:bg-red-100'
              }`}
              disabled={isLoading}
              title="Microphone Input"
            >
              {isListening ? <Square size={20} className="fill-current" /> : <Mic size={20} />}
            </button>

            <div className="flex-1 relative flex items-center">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder="Type your message here..."
                className="w-full h-12 bg-slate-50 border border-slate-100 rounded-xl px-4 pr-12 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium text-slate-700"
                disabled={isLoading || isListening}
              />
              
              {isListening && (
                <div className="absolute inset-0 bg-slate-50 rounded-xl flex items-center px-4 gap-3 border border-red-200">
                  <div className="flex items-center gap-1 h-4">
                    {[1, 2, 3, 4, 5].map(i => (
                      <motion.div 
                        key={i}
                        animate={{ height: [4, 12, 4] }} 
                        transition={{ repeat: Infinity, duration: 0.5, delay: i * 0.1 }} 
                        className="w-1 bg-red-400 rounded-full" 
                      />
                    ))}
                  </div>
                  <span className="text-xs font-bold text-red-500 uppercase tracking-widest">Listening...</span>
                  <button 
                    onClick={stopListening}
                    className="ml-auto text-[10px] font-black text-red-600 uppercase tracking-tighter hover:bg-red-100 px-2 py-1 rounded"
                  >
                    STOP
                  </button>
                </div>
              )}
            </div>

            <button
              onClick={handleManualSend}
              disabled={!inputText.trim() || isLoading || isListening}
              className={`h-12 px-6 rounded-xl bg-blue-600 text-white text-xs font-bold tracking-widest shadow-lg shadow-blue-500/20 hover:bg-blue-700 hover:-translate-y-0.5 active:scale-95 transition-all flex items-center gap-2 uppercase disabled:opacity-50 disabled:grayscale disabled:translate-y-0 disabled:shadow-none`}
            >
              {isLoading ? (
                <>WAITING <Loader2 size={16} className="animate-spin" /></>
              ) : (
                <>SEND <Send size={16} /></>
              )}
            </button>
          </div>
        </div>
      </main>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e2e8f0;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #cbd5e1;
        }
        
        .prose p {
          margin-top: 0.5em;
          margin-bottom: 0.5em;
          line-height: 1.6;
        }
        .prose ul, .prose ol {
          margin-top: 0.5em;
          margin-bottom: 0.5em;
        }
      `}</style>
    </div>
  );
}
