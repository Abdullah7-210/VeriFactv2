'use client';
import { useState, useEffect } from 'react';

interface Article {
  title: string;
  url: string;
  description?: string;
}

export default function Home() {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [savedNews, setSavedNews] = useState<Article[]>([]);

  // Load saved bookmarks safely on startup
  useEffect(() => {
    const localData = localStorage.getItem('v2_saved_news');
    if (localData) setSavedNews(JSON.parse(localData));
  }, []);

  const saveArticle = (art: Article) => {
    if (!savedNews.some(item => item.url === art.url)) {
      const updated = [...savedNews, art];
      setSavedNews(updated);
      localStorage.setItem('v2_saved_news', JSON.stringify(updated));
    }
  };

  const removeArticle = (url: string) => {
    const updated = savedNews.filter(item => item.url !== url);
    setSavedNews(updated);
    localStorage.setItem('v2_saved_news', JSON.stringify(updated));
  };

  const handleVerify = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch('/api/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query })
      });
      const data = await res.json();
      setResult(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-50 p-6 font-sans max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <header className="border-b border-zinc-800 pb-4">
        <h1 className="text-2xl font-black tracking-wider text-red-500">VERIFACT ENGINE v2</h1>
        <p className="text-xs text-zinc-400">High-speed real-time rumor verification nexus</p>
      </header>

      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Left/Middle Column: Search & Live News Analysis */}
        <div className="md:col-span-2 space-y-4">
          <div className="flex gap-2">
            <input 
              className="bg-zinc-900 border border-zinc-800 rounded px-4 py-3 text-sm w-full focus:outline-none focus:border-zinc-700 transition"
              value={query} 
              onChange={(e) => setQuery(e.target.value)} 
              placeholder="Paste rumor or news headline to analyze..." 
            />
            <button 
              className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded text-sm font-bold transition duration-200"
              onClick={handleVerify}
              disabled={loading}
            >
              {loading ? 'Analyzing...' : 'Verify'}
            </button>
          </div>

          {result && (
            <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-lg space-y-4 animate-fade-in">
              <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
                <span className={`text-xl font-black ${result.verdict === 'TRUE' ? 'text-green-500' : result.verdict === 'FALSE' ? 'text-red-500' : 'text-amber-500'}`}>
                  VERDICT: {result.verdict}
                </span>
                <span className="text-xs font-mono text-zinc-400 bg-zinc-950 px-2 py-1 rounded">
                  Confidence: {result.confidenceScore}%
                </span>
              </div>
              <p className="text-base font-semibold leading-relaxed text-zinc-200">{result.summary}</p>
              <p className="text-xs text-zinc-400">{result.deepDiveContext}</p>

              {/* Verified News Context Stream */}
              {result.sources.length > 0 && (
                <div className="pt-4 space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500">More News Sources Found ({result.sources.length})</h3>
                  <div className="grid gap-2">
                    {result.sources.map((src: any) => (
                      <div key={src.url} className="bg-zinc-950 border border-zinc-800 p-3 rounded flex justify-between items-start gap-4">
                        <div className="space-y-1">
                          <a href={src.url} target="_blank" rel="noreferrer" className="text-sm font-medium hover:underline text-blue-400 block">{src.title}</a>
                          <p className="text-xs text-zinc-400 line-clamp-2">{src.description}</p>
                        </div>
                        <button 
                          onClick={() => saveArticle(src)}
                          className="bg-zinc-900 border border-zinc-800 text-xs hover:bg-zinc-800 px-2 py-1 rounded text-zinc-300 transition shrink-0"
                        >
                          ⭐ Save
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Column: Bookmarks Panel */}
        <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-lg h-fit space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-400 border-b border-zinc-800 pb-2 flex justify-between items-center">
            <span>⭐ Stashed Articles</span>
            <span className="bg-zinc-800 text-zinc-300 px-2 py-0.5 rounded text-xs">{savedNews.length}</span>
          </h2>
          {savedNews.length === 0 ? (
            <p className="text-xs text-zinc-500 italic py-4 text-center">No articles bookmarked yet.</p>
          ) : (
            <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
              {savedNews.map((art) => (
                <div key={art.url} className="bg-zinc-950 p-3 rounded border border-zinc-800 space-y-2 text-xs">
                  <a href={art.url} target="_blank" rel="noreferrer" className="font-medium text-zinc-200 hover:underline block line-clamp-2">{art.title}</a>
                  <button 
                    onClick={() => removeArticle(art.url)}
                    className="text-red-400 hover:text-red-300 font-medium cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </main>
  );
}