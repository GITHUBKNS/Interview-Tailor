import React, { useState } from 'react';
import { Card, Button, Input, Textarea } from './UI';
import { Upload, Link as LinkIcon, Briefcase, Building2, Sparkles, Trash2 } from 'lucide-react';

export const SetupForm = ({ onStart }: { onStart: (data: any) => void }) => {
  const [formData, setFormData] = useState({
    company: '',
    position: '',
    url: '',
    jdText: '',
    resumeText: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const body = new FormData();
    body.append('file', file);

    setLoading(true);
    try {
      const res = await fetch('/api/parse-file', { method: 'POST', body });
      const data = await res.json();
      if (data.text) setFormData(prev => ({ ...prev, resumeText: data.text }));
    } catch (err) {
      setError('Failed to parse file. Please paste text manually.');
    } finally {
      setLoading(false);
    }
  };

  const handleFetchUrl = async () => {
    if (!formData.url) return;
    setLoading(true);
    try {
      const res = await fetch('/api/fetch-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: formData.url }),
      });
      const data = await res.json();
      if (data.text) setFormData(prev => ({ ...prev, jdText: data.text }));
    } catch (err) {
      setError('Failed to fetch URL. Please paste JD manually.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = () => {
    if (!formData.company || !formData.position || !formData.resumeText || !formData.jdText) {
      setError('Please fill in all required fields.');
      return;
    }
    onStart(formData);
  };

  return (
    <div className="max-w-4xl mx-auto py-12 px-6">
      <div className="mb-12 text-center">
        <h1 className="text-5xl font-bold tracking-tight mb-4">Interview Tailor</h1>
        <p className="text-zinc-500 text-lg">Generate human-sounding, highly tailored answers for your next big role.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card className="p-6 space-y-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-zinc-100 rounded-lg"><Building2 size={20} /></div>
            <h2 className="font-bold text-xl">Target Role</h2>
          </div>
          
          <Input 
            label="Company" 
            placeholder="e.g. Google, Stripe, Airbnb" 
            value={formData.company}
            onChange={(e: any) => setFormData({ ...formData, company: e.target.value })}
          />
          <Input 
            label="Position" 
            placeholder="e.g. Senior Software Engineer" 
            value={formData.position}
            onChange={(e: any) => setFormData({ ...formData, position: e.target.value })}
          />
          
          <div className="space-y-4 pt-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Job Description</label>
              <Button variant="ghost" className="h-8 text-xs px-2" onClick={handleFetchUrl} disabled={!formData.url || loading}>
                <LinkIcon size={14} /> Fetch from URL
              </Button>
            </div>
            <Input 
              placeholder="Job Posting URL (Optional)" 
              value={formData.url}
              onChange={(e: any) => setFormData({ ...formData, url: e.target.value })}
            />
            <Textarea 
              placeholder="Paste the job description here..." 
              rows={8}
              value={formData.jdText}
              onChange={(e: any) => setFormData({ ...formData, jdText: e.target.value })}
            />
          </div>
        </Card>

        <Card className="p-6 space-y-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-zinc-100 rounded-lg"><Briefcase size={20} /></div>
            <h2 className="font-bold text-xl">Your Experience</h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Resume Content</label>
              <label className="cursor-pointer">
                <div className="flex items-center gap-2 text-xs font-medium text-zinc-600 hover:text-black transition-colors">
                  <Upload size={14} /> Upload PDF/DOCX
                </div>
                <input type="file" className="hidden" accept=".pdf,.docx" onChange={handleFileUpload} />
              </label>
            </div>
            <Textarea 
              placeholder="Paste your resume text here..." 
              rows={16}
              value={formData.resumeText}
              onChange={(e: any) => setFormData({ ...formData, resumeText: e.target.value })}
            />
          </div>
        </Card>
      </div>

      {error && <p className="text-red-500 text-sm mt-6 text-center font-medium">{error}</p>}

      <div className="mt-12 flex flex-col items-center gap-4">
        <Button 
          className="w-full max-w-md py-4 text-lg shadow-xl shadow-black/10" 
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? "Processing..." : <><Sparkles size={20} /> Analyze & Start Interview</>}
        </Button>
        <Button variant="ghost" onClick={() => setFormData({ company: '', position: '', url: '', jdText: '', resumeText: '' })}>
          <Trash2 size={16} /> Reset All Data
        </Button>
      </div>
    </div>
  );
};
