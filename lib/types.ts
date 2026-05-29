// Subset of the EXE's types — only what's in the share bundle.

export type ActionItem = {
  text: string;
  completed: boolean;
};

export type TranscriptChunk = {
  index: number;
  start_sec: number;
  end_sec: number;
  original: string;
  transliterated: string;
};

export type AudioSegmentMeta = {
  index: number;
  duration_sec: number;
  drive_file_id: string;
};

export type CalendarEvent = {
  provider: string;
  external_id?: string | null;
  title: string;
  start_time: string;
  end_time?: string | null;
  participants: string[];
};

export type ShareBundle = {
  version: string;
  id: string;
  title: string;
  summary: string;
  action_items: ActionItem[];
  decisions: string[];
  next_steps: string[];
  custom_sections: Record<string, string | string[]>;
  chunks: TranscriptChunk[];
  audio_segments: AudioSegmentMeta[];
  calendar_event?: CalendarEvent | null;
  created_at: string | null;
  updated_at: string | null;
};
