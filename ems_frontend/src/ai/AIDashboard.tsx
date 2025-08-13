import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { searchAI } from '../services/AISearchService';
import type { AISearchResponse, RelatedContentItem, StatsShape, HistoryEntry, FileLink } from './types';
import { inferFileTypeFromUrl } from './types';
import { Bar, Pie } from 'react-chartjs-2';
import 'chart.js/auto';
import 'bootstrap/dist/css/bootstrap.min.css';
import './ai.css';

const DEFAULT_QUESTION = 'Who is the CEO of Hutech Solutions?';
const MEMORY_KEY = 'ai_memory_queries_v1';

function useLocalMemory() {
  const [memory, setMemory] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(MEMORY_KEY);
      if (saved) setMemory(JSON.parse(saved));
    } catch {}
  }, []);

  const push = useCallback((q: string) => {
    setMemory(prev => {
      const existing = prev.filter(item => item !== q);
      const next = [q, ...existing].slice(0, 5);
      localStorage.setItem(MEMORY_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  return { memory, push };
}

function SmartAvatar({ name }: { name?: string }) {
  const initials = (name || 'AI').split(/\s+/).filter(Boolean).slice(0, 2).map(s => s[0]?.toUpperCase()).join('');
  const hue = useMemo(() => Math.floor(Math.random() * 360), []);
  const style: React.CSSProperties = {
    background: `linear-gradient(135deg, hsl(${hue}, 70%, 50%), hsl(${(hue + 60) % 360}, 70%, 60%))`,
  };
  return <div className="avatar" style={style} aria-label="Smart Avatar">{initials || 'AI'}</div>;
}

function ConfidenceBar({ value }: { value?: number }) {
  const pct = Math.max(0, Math.min(100, Math.round(value ?? 0)));
  return (
    <div className="w-100">
      <div className="d-flex align-items-center mb-1" aria-label="Confidence">
        <small className="text-muted">Confidence</small>
        <small className="ms-auto text-muted">{pct}%</small>
      </div>
      <div className="confidence-bar" style={{ width: `${pct}%`, backgroundSize: '200% 100%' }} />
    </div>
  );
}

function MediaStrip({ imageLinks, fileLinks }: { imageLinks?: string[]; fileLinks?: FileLink[] }) {
  if ((!imageLinks || imageLinks.length === 0) && (!fileLinks || fileLinks.length === 0)) return null;
  return (
    <div className="glass-card p-3 mt-3 fade-in">
      <div className="d-flex justify-content-between align-items-center mb-2">
        <h6 className="m-0">Media</h6>
      </div>
      {imageLinks && imageLinks.length > 0 && (
        <div className="media-strip mb-2">
          {imageLinks.map((src, idx) => (
            <img key={idx} src={src} alt={`media-${idx}`} className="thumb" loading="lazy" />
          ))}
        </div>
      )}
                {fileLinks && fileLinks.length > 0 && (
        <div className="d-flex flex-wrap gap-2">
          {fileLinks.map((f, idx) => {
            const type = (f.type || inferFileTypeFromUrl(f.url)).toLowerCase();
            const color = type === 'pdf' ? '#dc3545' : type === 'xls' ? '#198754' : type === 'doc' ? '#0d6efd' : '#6c757d';
            const icon = type === 'pdf' ? 'bi-filetype-pdf' : type === 'xls' ? 'bi-filetype-xls' : type === 'doc' ? 'bi-filetype-doc' : type === 'csv' ? 'bi-filetype-csv' : type === 'txt' ? 'bi-filetype-txt' : 'bi-file-earmark';
            const label = (f.name || type || 'file').toUpperCase();
            return (
              <a key={idx} href={f.url} target="_blank" rel="noreferrer" className="text-decoration-none">
                <span className="file-chip">
                  <i className={`bi ${icon}`} style={{ color }}></i>
                  <span>{label}</span>
                </span>
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
}

function RelatedContentCarousel({ items }: { items?: RelatedContentItem[] }) {
  const [idx, setIdx] = useState(0);
  const [expanded, setExpanded] = useState(false);
  if (!items || items.length === 0) return null;
  const current = items[idx % items.length];
  return (
    <div className="glass-card p-3 mt-3 fade-in">
      <div className="d-flex justify-content-between align-items-center mb-2">
        <h6 className="m-0">Related</h6>
        <div className="d-flex gap-2">
          <button className="btn btn-sm btn-outline-primary btn-ripple" onClick={() => setExpanded(e => !e)}>
            {expanded ? 'Hide' : 'View More'}
          </button>
          <button className="btn btn-sm btn-primary btn-ripple" onClick={() => setIdx(i => (i + 1) % items.length)}>
            Next
          </button>
        </div>
      </div>
      <div className="related-card">
        <img src={current.image || 'https://via.placeholder.com/120x90?text=No+Image'} alt="related" className="related-thumb" />
        <div>
          <div className="fw-semibold">{current.title}</div>
          <div className="text-muted small">{current.description}</div>
          {expanded && current.details && (
            <div className="small mt-2">{current.details}</div>
          )}
          {current.url && (
            <a href={current.url} target="_blank" rel="noreferrer" className="btn btn-sm btn-link ps-0">Open Link</a>
          )}
        </div>
      </div>
    </div>
  );
}

function SmartFollowUps({ items, onClick }: { items?: string[]; onClick: (q: string, ev: React.MouseEvent) => void }) {
  if (!items || items.length === 0) return null;
  return (
    <div className="glass-card p-3 mt-3 fade-in">
      <div className="mb-2 fw-semibold">Smart follow-ups</div>
      <div>
        {items.map((q, i) => (
          <button
            key={i}
            className="btn btn-outline-primary btn-sm rounded-pill me-2 mb-2 btn-ripple"
            onClick={(e) => onClick(q, e)}
          >
            {q}
          </button>
        ))}
      </div>
    </div>
  );
}

function ChartMode({ stats }: { stats?: StatsShape }) {
  if (!stats || !stats.data || Object.keys(stats.data).length === 0) return null;
  const labels = Object.keys(stats.data);
  const values = Object.values(stats.data);
  const data = {
    labels,
    datasets: [
      {
        label: 'Stats',
        data: values,
        backgroundColor: labels.map((_, i) => `hsl(${(i * 57) % 360}, 70%, 60%)`),
      },
    ],
  } as const;
  return (
    <div className="glass-card p-3 mt-3 fade-in">
      <div className="d-flex justify-content-between align-items-center mb-2">
        <h6 className="m-0">Chart Mode</h6>
      </div>
      {stats.type === 'pie' ? (
        <Pie data={data} />
      ) : (
        <Bar data={data} />
      )}
    </div>
  );
}

function KnowledgeTimeline({ history, onSelect }: { history?: HistoryEntry[]; onSelect: (i: number) => void }) {
  const [index, setIndex] = useState(0);
  if (!history || history.length === 0) return null;
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const i = Number(e.target.value);
    setIndex(i);
    onSelect(i);
  };
  return (
    <div className="glass-card p-3 mt-3 fade-in timeline-card">
      <div className="d-flex justify-content-between align-items-center mb-2">
        <h6 className="m-0">Knowledge Timeline</h6>
        <small className="text-muted">{history[index]?.date ? new Date(history[index].date).toLocaleDateString() : ''}</small>
      </div>
      <input type="range" className="form-range" min={0} max={history.length - 1} value={index} onChange={handleChange} />
    </div>
  );
}

export default function AIDashboard() {
  const [query, setQuery] = useState<string>(DEFAULT_QUESTION);
  const [data, setData] = useState<AISearchResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [timelineIndex, setTimelineIndex] = useState<number>(0);

  const { memory, push } = useLocalMemory();
  const [showMemory, setShowMemory] = useState(true);

  const controllerRef = useRef<AbortController | null>(null);

  const runSearch = useCallback(async (q: string) => {
    setLoading(true); setError(null);
    controllerRef.current?.abort();
    controllerRef.current = new AbortController();
    try {
      const result = await searchAI(q);
      setData(result);
      setTimelineIndex(0);
      push(q);
    } catch (err: any) {
      setError(err?.message || 'Failed to fetch');
    } finally {
      setLoading(false);
    }
  }, [push]);

  useEffect(() => {
    runSearch(query);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) runSearch(query.trim());
  };

  const handleRipple = (e: React.MouseEvent<HTMLElement>) => {
    const target = e.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();
    target.style.setProperty('--ripple-x', `${e.clientX - rect.left}px`);
    target.style.setProperty('--ripple-y', `${e.clientY - rect.top}px`);
  };

  const speakAnswer = async () => {
    if (!data?.answer) return;
    try {
      const { speakViaBackendOrBrowser } = await import('../services/TTSService');
      await speakViaBackendOrBrowser(data.answer);
    } catch {}
  };


  const display = useMemo(() => {
    if (!data) return null;
    const d = data.history && data.history.length > 0 ? {
      ...data,
      answer: data.history[timelineIndex]?.answer || data.answer,
      confidence: data.history[timelineIndex]?.confidence ?? data.confidence,
      last_updated: data.history[timelineIndex]?.date || data.last_updated,
    } : data;
    return d;
  }, [data, timelineIndex]);

  return (
    <div className="container py-3">
      <div className="row g-3">
        <div className="col-lg-9">
          <form onSubmit={handleSubmit} className="mb-3">
            <div className="input-group">
              <input
                className="form-control form-control-lg"
                placeholder="Ask anything..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <button onMouseDown={handleRipple} className="btn btn-primary btn-lg btn-ripple" type="submit" disabled={loading}>Search</button>
            </div>
          </form>

          {/* Main Answer Card */}
          <div className="glass-card p-3 fade-in">
            <div className="d-flex align-items-center gap-3">
              {display?.ceo?.image_url ? (
                <img src={display.ceo.image_url} alt="avatar" className="avatar" />
              ) : (
                <SmartAvatar name={display?.ceo?.name || 'AI'} />
              )}
              <div className="flex-grow-1">
                <div className="d-flex align-items-center gap-2">
                  <h5 className="m-0">{display?.ceo?.name || 'Answer'}</h5>
                  <button className="btn btn-sm btn-outline-secondary ms-auto btn-ripple" type="button" onClick={speakAnswer} onMouseDown={handleRipple} aria-label="Voice Mode">
                    <i className="bi bi-speaker"></i>
                  </button>
                </div>
                <div className="mt-2" style={{ fontSize: '1.05rem' }}>{display?.answer || 'No answer'}</div>
                <div className="d-flex align-items-center mt-2 gap-3">
                  <div style={{ minWidth: 200 }}>
                    <ConfidenceBar value={display?.confidence} />
                  </div>
                </div>
                <div className="mt-2">
                  <small className="text-muted">Last updated: {display?.last_updated ? new Date(display.last_updated).toLocaleDateString() : '—'}</small>
                </div>
              </div>
            </div>
          </div>

          {/* Media Strip */}
          <MediaStrip imageLinks={display?.image_links} fileLinks={display?.file_links} />

          {/* Related Content Carousel */}
          <RelatedContentCarousel items={display?.related_content} />

          {/* Smart Follow Ups */}
          <SmartFollowUps items={display?.follow_ups} onClick={(q, e) => { handleRipple(e); setQuery(q); runSearch(q); }} />

          {/* Chart Mode */}
          <ChartMode stats={display?.stats} />

          {/* Knowledge Timeline */}
          <KnowledgeTimeline history={data?.history} onSelect={setTimelineIndex} />

          {loading && (
            <div className="text-center text-muted mt-3">Loading...</div>
          )}
          {error && (
            <div className="alert alert-danger mt-3">{error}</div>
          )}
        </div>
        {/* Sidebar */}
        <div className="col-lg-3">
          <div className="glass-card p-3 fade-in">
            <div className="d-flex align-items-center">
              <h6 className="m-0">AI Memory</h6>
              <div className="form-check form-switch ms-auto">
                <input className="form-check-input" type="checkbox" id="toggleMemory" checked={showMemory} onChange={e => setShowMemory(e.target.checked)} />
                <label className="form-check-label" htmlFor="toggleMemory">Show</label>
              </div>
            </div>
            {showMemory && (
              <div className="mt-2">
                {memory.length === 0 ? (
                  <div className="text-muted small">No history yet</div>
                ) : (
                  <ul className="list-unstyled m-0">
                    {memory.map((m, i) => (
                      <li key={i} className="d-flex align-items-center py-1">
                        <button className="btn btn-link btn-sm text-start p-0" onClick={() => { setQuery(m); runSearch(m); }}>{m}</button>
                      </li>
                    ))}
                  </ul>
                )}
                <button className="btn btn-sm btn-outline-secondary mt-2" onClick={() => runSearch(query)}>Revisit Answer</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}