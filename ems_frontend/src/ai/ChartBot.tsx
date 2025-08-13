import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Bar, Line, Pie } from 'react-chartjs-2';
import 'chart.js/auto';
import 'bootstrap/dist/css/bootstrap.min.css';
import './ai.css';
import { fetchChartBot, ChartBotResponse } from '../services/ChartBotService';

function buildChartData(resp: ChartBotResponse, forcedType?: string) {
  if (resp.chart && resp.chart.labels && resp.chart.datasets && resp.chart.datasets.length > 0) {
    return { type: forcedType || resp.chart.type || 'bar', labels: resp.chart.labels, datasets: resp.chart.datasets };
  }
  const labels = resp.labels || (resp.data ? Object.keys(resp.data) : []);
  const values = resp.values || (resp.data ? Object.values(resp.data) : []);
  const palette = labels.map((_, i) => `hsl(${(i * 53) % 360}, 70%, 55%)`);
  return {
    type: (forcedType || 'bar') as string,
    labels,
    datasets: [
      { label: 'Series', data: values as number[], backgroundColor: palette, borderColor: palette },
    ],
  };
}

export default function ChartBot() {
  const [query, setQuery] = useState('Show revenue by product for last quarter');
  const [resp, setResp] = useState<ChartBotResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [chartType, setChartType] = useState<'auto' | 'bar' | 'line' | 'pie'>('auto');
  const [showTable, setShowTable] = useState(false);

  const chartRef = useRef<any>(null);

  const onSearch = useCallback(async (q: string) => {
    setLoading(true); setError(null);
    try {
      const data = await fetchChartBot(q);
      setResp(data);
    } catch (e: any) {
      setError(e?.message || 'Failed to fetch');
    } finally {
      setLoading(false);
    }
  }, []);

  const display = useMemo(() => {
    const forced = chartType === 'auto' ? undefined : chartType;
    return buildChartData(resp || {}, forced);
  }, [resp, chartType]);

  const exportPNG = () => {
    const chart = chartRef.current;
    if (!chart) return;
    const url = chart.canvas?.toDataURL('image/png');
    if (!url) return;
    const a = document.createElement('a');
    a.href = url;
    a.download = 'chart.png';
    a.click();
  };

  const speak = async () => {
    if (!resp?.insights) return;
    try {
      const { speakViaBackendOrBrowser } = await import('../services/TTSService');
      await speakViaBackendOrBrowser(resp.insights);
    } catch {}
  };

  const ChartComp = display.type === 'pie' ? Pie : display.type === 'line' ? Line : Bar;

  return (
    <div className="container py-3">
      <form onSubmit={(e) => { e.preventDefault(); if (query.trim()) onSearch(query.trim()); }} className="mb-3">
        <div className="input-group">
          <input className="form-control form-control-lg" placeholder="Ask for a chart..." value={query} onChange={(e) => setQuery(e.target.value)} />
          <button className="btn btn-primary btn-lg" type="submit" disabled={loading}>Generate</button>
        </div>
      </form>

      <div className="glass-card p-3 fade-in">
        <div className="d-flex align-items-center gap-2 mb-2">
          <h5 className="m-0">Chart Bot</h5>
          <div className="ms-auto d-flex align-items-center gap-2">
            <select className="form-select form-select-sm" style={{ width: 140 }} value={chartType} onChange={(e) => setChartType(e.target.value as any)}>
              <option value="auto">Auto</option>
              <option value="bar">Bar</option>
              <option value="line">Line</option>
              <option value="pie">Pie</option>
            </select>
            <button className="btn btn-sm btn-outline-secondary" onClick={exportPNG} type="button">Export PNG</button>
            <button className="btn btn-sm btn-outline-secondary" onClick={speak} type="button" title="Speak insights">🔊</button>
          </div>
        </div>
        {loading && <div className="text-muted">Generating...</div>}
        {error && <div className="alert alert-danger mb-2">{error}</div>}
        {resp && display.labels && display.labels.length > 0 && (
          <div className="p-2">
            <ChartComp ref={chartRef} data={{ labels: display.labels, datasets: display.datasets as any }} />
          </div>
        )}
        {resp?.insights && (
          <div className="mt-2">
            <div className="fw-semibold">Insights</div>
            <div className="text-muted">{resp.insights}</div>
          </div>
        )}
        {(resp?.table || resp?.data) && (
          <div className="mt-2">
            <button className="btn btn-sm btn-outline-primary" type="button" onClick={() => setShowTable(s => !s)}>
              {showTable ? 'Hide Data' : 'Show Data'}
            </button>
            {showTable && (
              <div className="table-responsive mt-2">
                <table className="table table-sm table-bordered">
                  <thead>
                    <tr>
                      <th>Label</th>
                      <th>Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {resp.table ? resp.table.map((row, i) => (
                      <tr key={i}><td>{String(row.label ?? Object.values(row)[0])}</td><td>{Number(row.value ?? Object.values(row)[1])}</td></tr>
                    )) : Object.entries(resp.data || {}).map(([k, v]) => (
                      <tr key={k}><td>{k}</td><td>{Number(v)}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {resp?.follow_ups && resp.follow_ups.length > 0 && (
        <div className="glass-card p-3 mt-3 fade-in">
          <div className="mb-2 fw-semibold">Try next</div>
          {resp.follow_ups.map((f, i) => (
            <button key={i} className="btn btn-outline-primary btn-sm rounded-pill me-2 mb-2" onClick={() => { setQuery(f); onSearch(f); }}>
              {f}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}