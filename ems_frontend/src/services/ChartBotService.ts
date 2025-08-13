import axios from 'axios';

export interface ChartDataset {
  label?: string;
  data: number[];
  backgroundColor?: string | string[];
  borderColor?: string | string[];
}

export interface ChartPayload {
  type?: 'bar' | 'line' | 'pie' | 'doughnut';
  labels?: string[];
  datasets?: ChartDataset[];
}

export interface ChartBotResponse {
  chart?: ChartPayload;
  data?: Record<string, number>;
  labels?: string[];
  values?: number[];
  insights?: string;
  table?: Array<Record<string, string | number>>;
  follow_ups?: string[];
}

const BASE_URL = import.meta.env.VITE_AI_BASE_URL || 'http://localhost:3001';
const CHART_PATH = import.meta.env.VITE_CHART_BOT_PATH || '/chart';

export async function fetchChartBot(query: string): Promise<ChartBotResponse> {
  const url = `${BASE_URL}${CHART_PATH}`;
  try {
    const res = await axios.get<ChartBotResponse>(url, { params: { q: query } });
    return res.data;
  } catch (err) {
    const res = await axios.post<ChartBotResponse>(url, { q: query, query });
    return res.data;
  }
}