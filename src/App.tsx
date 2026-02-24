import React, { useState } from 'react';
import { SetupForm } from './components/SetupForm';
import { Chat } from './components/Chat';
import { FitSnapshot } from './components/FitSnapshot';
import { StoryBank } from './components/StoryBank';
import { Button } from './components/UI';
import { extractInterviewContext, InterviewContext } from './services/geminiService';
import { LayoutPanelLeft, LogOut, RefreshCcw } from 'lucide-react';

export default function App() {
  const [session, setSession] = useState<{
    company: string;
    position: string;
    context: InterviewContext;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  const handleStart = async (data: any) => {
    setLoading(true);
    try {
      const context = await extractInterviewContext(data);
      setSession({
        company: data.company,
        position: data.position,
        context
      });
    } catch (err) {
      console.error(err);
      alert("Failed to analyze inputs. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    if (confirm("Are you sure you want to clear this session? All data will be lost.")) {
      setSession(null);
    }
  };

  if (loading) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-zinc-50">
        <div className="relative w-24 h-24 mb-8">
          <div className="absolute inset-0 border-4 border-zinc-200 rounded-full" />
          <div className="absolute inset-0 border-4 border-black rounded-full border-t-transparent animate-spin" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight mb-2">Analyzing Your Profile</h2>
        <p className="text-zinc-500 animate-pulse">Mapping your experience to the role requirements...</p>
      </div>
    );
  }

  if (!session) {
    return <SetupForm onStart={handleStart} />;
  }

  return (
    <div className="h-screen flex flex-col bg-zinc-50">
      {/* Header */}
      <header className="h-16 bg-white border-b border-zinc-200 px-6 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center text-white font-bold">IT</div>
          <div>
            <h1 className="text-sm font-bold leading-none">{session.position}</h1>
            <p className="text-[11px] text-zinc-500 font-medium">{session.company}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="ghost" className="h-9 px-3 text-xs" onClick={handleReset}>
            <LogOut size={14} /> End Session
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex overflow-hidden">
        {/* Left Sidebar */}
        <aside className="w-80 border-r border-zinc-200 bg-white overflow-y-auto p-6 no-scrollbar shrink-0">
          <FitSnapshot context={session.context} />
        </aside>

        {/* Chat Area */}
        <section className="flex-1 bg-white flex flex-col">
          <Chat context={session.context} />
        </section>

        {/* Right Sidebar */}
        <aside className="w-96 border-l border-zinc-200 bg-zinc-50/50 overflow-y-auto p-6 no-scrollbar shrink-0">
          <StoryBank stories={session.context.storyBank} />
        </aside>
      </main>
    </div>
  );
}
