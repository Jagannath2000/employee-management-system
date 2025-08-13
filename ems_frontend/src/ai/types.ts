export interface FileLink {
  url: string;
  type?: string;
  name?: string;
}

export interface RelatedContentItem {
  image?: string;
  title: string;
  description?: string;
  url?: string;
  details?: string;
}

export interface HistoryEntry {
  date: string; // ISO date string
  answer: string;
  confidence?: number;
}

export interface StatsShape {
  type?: 'pie' | 'bar';
  data: Record<string, number>;
}

export interface CEOInfo {
  name?: string;
  image_url?: string;
}

export interface AISearchResponse {
  answer: string;
  ceo?: CEOInfo;
  confidence?: number; // 0-100
  last_updated?: string; // ISO date string
  image_links?: string[];
  file_links?: FileLink[];
  related_content?: RelatedContentItem[];
  follow_ups?: string[];
  stats?: StatsShape;
  history?: HistoryEntry[];
}

export function inferFileTypeFromUrl(url: string): string {
  try {
    const u = new URL(url);
    const pathname = u.pathname.toLowerCase();
    if (pathname.endsWith('.pdf')) return 'pdf';
    if (pathname.endsWith('.doc') || pathname.endsWith('.docx')) return 'doc';
    if (pathname.endsWith('.xls') || pathname.endsWith('.xlsx')) return 'xls';
    if (pathname.endsWith('.ppt') || pathname.endsWith('.pptx')) return 'ppt';
    if (pathname.endsWith('.csv')) return 'csv';
    if (pathname.endsWith('.txt')) return 'txt';
    return 'file';
  } catch {
    return 'file';
  }
}