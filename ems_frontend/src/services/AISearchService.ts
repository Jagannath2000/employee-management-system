import axios from 'axios';
import type { AISearchResponse } from '../ai/types';

const BASE_URL = import.meta.env.VITE_AI_BASE_URL || 'http://localhost:3001';
const SEARCH_PATH = import.meta.env.VITE_AI_SEARCH_PATH || '/search';

export async function searchAI(question: string): Promise<AISearchResponse> {
  const url = `${BASE_URL}${SEARCH_PATH}`;
  try {
    const res = await axios.get<AISearchResponse>(url, { params: { q: question } });
    return res.data;
  } catch (err) {
    // Optional fallback to POST if backend expects JSON body
    try {
      const res = await axios.post<AISearchResponse>(url, { q: question, question });
      return res.data;
    } catch (innerErr) {
      throw innerErr;
    }
  }
}