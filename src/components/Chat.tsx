import React, { useState, useRef, useEffect } from 'react';
import { Card, Button, Textarea } from './UI';
import { Mic, Send, Volume2, Settings2, HelpCircle, MessageSquare } from 'lucide-react';
import Markdown from 'react-markdown';
import { generateInterviewAnswer, transcribeAudio } from '../services/geminiService';
import { motion, AnimatePresence } from 'motion/react';

export const Chat = ({ context }: { context: any }) => {
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [controls, setControls] = useState({
    style: 'Standard',
    format: 'Natural',
    tone: 'Confident',
    difficulty: 'Behavioral',
    askClarifying: true,
    fastMode: false
  });
  const [showWhy, setShowWhy] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (text?: string) => {
    const query = text || input;
    if (!query.trim()) return;

    const userMsg = { role: 'user', content: query };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const answer = await generateInterviewAnswer({
        context,
        question: query,
        history: messages.slice(-6),
        controls
      });
      setMessages(prev => [...prev, { role: 'assistant', content: answer }]);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const toggleRecording = async () => {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64Audio = (reader.result as string).split(',')[1];
          setLoading(true);
          try {
            const transcript = await transcribeAudio(base64Audio);
            if (transcript) {
              setInput(prev => prev ? `${prev} ${transcript.trim()}` : transcript.trim());
            }
          } catch (err) {
            console.error("Transcription failed", err);
          } finally {
            setLoading(false);
          }
        };
        stream.getTracks().forEach(track => track.stop());
        setIsRecording(false);
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Error accessing microphone", err);
      alert("Could not access microphone. Please ensure you have given permission.");
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between p-4 border-bottom border-zinc-100 bg-zinc-50/50">
        <div className="flex items-center gap-2">
          <MessageSquare size={18} className="text-zinc-400" />
          <h3 className="font-bold">Interview Practice</h3>
        </div>
        <div className="flex gap-2">
          <select 
            className="text-xs bg-white border border-zinc-200 rounded-lg px-2 py-1 outline-none"
            value={controls.difficulty}
            onChange={e => setControls({...controls, difficulty: e.target.value})}
          >
            <option>Screening</option>
            <option>Behavioral</option>
            <option>Technical</option>
            <option>Bar Raiser</option>
          </select>
          <Button 
            variant={controls.fastMode ? "primary" : "outline"} 
            className="h-8 text-[10px] px-2" 
            onClick={() => setControls({...controls, fastMode: !controls.fastMode})}
          >
            {controls.fastMode ? "Fast Mode ON" : "Fast Mode OFF"}
          </Button>
          <Button variant="ghost" className="p-2 h-8 w-8" onClick={() => setShowWhy(!showWhy)}>
            <HelpCircle size={16} />
          </Button>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-50">
            <div className="p-4 bg-zinc-100 rounded-full"><MessageSquare size={32} /></div>
            <div>
              <p className="font-medium">No messages yet</p>
              <p className="text-sm">Try asking: "Tell me about yourself" or "Why should we hire you?"</p>
            </div>
          </div>
        )}
        <AnimatePresence>
          {messages.map((m, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                "flex flex-col max-w-[85%]",
                m.role === 'user' ? "ml-auto items-end" : "items-start"
              )}
            >
              <div className={cn(
                "px-4 py-3 rounded-2xl text-sm leading-relaxed",
                m.role === 'user' 
                  ? "bg-black text-white rounded-tr-none" 
                  : "bg-zinc-100 text-zinc-900 rounded-tl-none markdown-body"
              )}>
                {m.role === 'assistant' ? <Markdown>{m.content}</Markdown> : m.content}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {loading && (
          <div className="flex gap-1 items-center text-zinc-400">
            <div className="w-1.5 h-1.5 bg-zinc-300 rounded-full animate-bounce" />
            <div className="w-1.5 h-1.5 bg-zinc-300 rounded-full animate-bounce [animation-delay:0.2s]" />
            <div className="w-1.5 h-1.5 bg-zinc-300 rounded-full animate-bounce [animation-delay:0.4s]" />
          </div>
        )}
      </div>

      <div className="p-4 border-t border-zinc-100 bg-white">
        <div className="flex gap-4 mb-4 overflow-x-auto pb-2 no-scrollbar">
          {['Concise', 'Standard', 'Deep Dive'].map(s => (
            <button 
              key={s}
              onClick={() => setControls({...controls, style: s})}
              className={cn(
                "whitespace-nowrap px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border transition-all",
                controls.style === s ? "bg-black text-white border-black" : "bg-white text-zinc-400 border-zinc-200 hover:border-zinc-400"
              )}
            >
              {s}
            </button>
          ))}
          <div className="w-px h-4 bg-zinc-200 self-center" />
          {['Natural', 'STAR', 'Bullets'].map(f => (
            <button 
              key={f}
              onClick={() => setControls({...controls, format: f})}
              className={cn(
                "whitespace-nowrap px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border transition-all",
                controls.format === f ? "bg-zinc-800 text-white border-zinc-800" : "bg-white text-zinc-400 border-zinc-200 hover:border-zinc-400"
              )}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="relative flex items-end gap-2">
          <div className="flex-1 relative">
            <Textarea 
              placeholder="Ask a question..." 
              rows={1}
              value={input}
              onChange={(e: any) => setInput(e.target.value)}
              className="pr-12 min-h-[48px] max-h-32"
            />
            <button 
              onClick={toggleRecording}
              className={cn(
                "absolute right-3 bottom-3 p-1.5 rounded-lg transition-all",
                isRecording ? "bg-red-500 text-white animate-pulse" : "text-zinc-400 hover:text-black"
              )}
            >
              <Mic size={18} />
            </button>
          </div>
          <Button 
            className="h-12 w-12 p-0 rounded-xl shrink-0" 
            onClick={() => handleSend()}
            disabled={loading || !input.trim()}
          >
            <Send size={20} />
          </Button>
        </div>
      </div>
    </div>
  );
};

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
