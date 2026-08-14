export interface Participant {
  id: number;
  name: string;
}

export interface Speaker {
  id: number;
  meeting_id: number;
  name: string;
  color_hex: string;
}

export interface TranscriptSegment {
  id: number;
  meeting_id: number;
  speaker_id?: number;
  speaker_name?: string;
  speaker_color?: string;
  start_ms: number;
  end_ms: number;
  text: string;
  sequence: number;
}

export interface Summary {
  id: number;
  meeting_id: number;
  overview_text: string;
  bullet_points: string[];
  custom_notes: string;
}

export interface Topic {
  id: number;
  meeting_id: number;
  title: string;
  start_ms: number;
}

export interface ActionItem {
  id: number;
  meeting_id: number;
  text: string;
  assignee_name: string;
  timestamp_ms: number;
  is_complete: boolean;
}

export interface MeetingListItem {
  id: number;
  title: string;
  date: string;
  duration_seconds: number;
  created_at: string;
  participants: Participant[];
  action_items_count: number;
  transcript_segments_count: number;
}

export interface MeetingDetail {
  id: number;
  title: string;
  date: string;
  duration_seconds: number;
  created_at: string;
  participants: Participant[];
  speakers: Speaker[];
  transcript_segments: TranscriptSegment[];
  summary?: Summary;
  topics: Topic[];
  action_items: ActionItem[];
}

export function getApiBase(): string {
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL;
  }
  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    if (host !== "localhost" && host !== "127.0.0.1") {
      return "https://wisp-ai-platform.onrender.com/api";
    }
  }
  return "http://localhost:8000/api";
}

export function formatMsToTime(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);
  return `${pad(minutes)}:${pad(seconds)}`;
}

export function formatSecondsToTime(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.floor(totalSeconds % 60);
  const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);
  return `${pad(minutes)}:${pad(seconds)}`;
}

export async function fetchMeetings(q?: string, sort: string = "recent"): Promise<MeetingListItem[]> {
  const params = new URLSearchParams();
  if (q) params.append("q", q);
  if (sort) params.append("sort", sort);

  const url = `${getApiBase()}/meetings?${params.toString()}`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch meetings");
  return res.json();
}

export async function fetchMeetingById(id: number): Promise<MeetingDetail> {
  const res = await fetch(`${getApiBase()}/meetings/${id}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch meeting detail");
  return res.json();
}

export async function createMeeting(data: {
  title: string;
  date?: string;
  participants: string[];
  raw_transcript?: string;
  overview_text?: string;
}): Promise<MeetingDetail> {
  const res = await fetch(`${getApiBase()}/meetings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to create meeting");
  return res.json();
}

export async function updateMeeting(
  id: number,
  data: { title?: string; date?: string; custom_notes?: string; overview_text?: string }
): Promise<MeetingDetail> {
  const res = await fetch(`${getApiBase()}/meetings/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to update meeting");
  return res.json();
}

export async function deleteMeeting(id: number): Promise<void> {
  const res = await fetch(`${getApiBase()}/meetings/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Failed to delete meeting");
}

export async function searchTranscriptSegments(meetingId: number, q: string): Promise<TranscriptSegment[]> {
  const res = await fetch(`${getApiBase()}/meetings/${meetingId}/transcript/search?q=${encodeURIComponent(q)}`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Failed to search transcript");
  return res.json();
}

export async function createActionItem(data: {
  meeting_id: number;
  text: string;
  assignee_name?: string;
  timestamp_ms?: number;
}): Promise<ActionItem> {
  const res = await fetch(`${getApiBase()}/action-items`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to create action item");
  return res.json();
}

export async function updateActionItem(
  id: number,
  data: { is_complete?: boolean; text?: string; assignee_name?: string }
): Promise<ActionItem> {
  const res = await fetch(`${getApiBase()}/action-items/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to update action item");
  return res.json();
}

export async function deleteActionItem(id: number): Promise<void> {
  const res = await fetch(`${getApiBase()}/action-items/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Failed to delete action item");
}
