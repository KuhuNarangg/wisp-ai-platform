"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Search,
  FileText,
  Bookmark,
  Sparkles,
  ArrowLeft,
  Trash2,
  Plus,
  Edit2,
  Save,
  User,
  Share2,
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import TopBar from "@/components/TopBar";
import {
  fetchMeetingById,
  updateMeeting,
  deleteMeeting,
  updateActionItem,
  createActionItem,
  MeetingDetail,
  TranscriptSegment,
  ActionItem,
  formatMsToTime,
  formatSecondsToTime,
} from "@/lib/api";

type TabType = "overview" | "bullet_points" | "action_items" | "custom_notes";

const SAMPLE_AUDIO_URL = "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3";

export default function MeetingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const meetingId = Number(params?.id);

  const [meeting, setMeeting] = useState<MeetingDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabType>("overview");

  // Audio Player State
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTimeMs, setCurrentTimeMs] = useState(0);
  const [durationSeconds, setDurationSeconds] = useState(0);
  const [isMuted, setIsMuted] = useState(false);

  // Transcript Search & Highlight State
  const [transcriptSearch, setTranscriptSearch] = useState("");
  const [filteredSegments, setFilteredSegments] = useState<TranscriptSegment[]>([]);
  const segmentRefs = useRef<{ [key: number]: HTMLDivElement | null }>({});

  // Notes state
  const [customNotes, setCustomNotes] = useState("");
  const [isSavingNotes, setIsSavingNotes] = useState(false);

  // Action item creation
  const [newActionText, setNewActionText] = useState("");
  const [newActionAssignee, setNewActionAssignee] = useState("");

  const loadMeetingData = useCallback(async () => {
    if (!meetingId) return;
    setLoading(true);
    try {
      const data = await fetchMeetingById(meetingId);
      setMeeting(data);
      setFilteredSegments(data.transcript_segments);
      setDurationSeconds(data.duration_seconds || 1200);
      if (data.summary) {
        setCustomNotes(data.summary.custom_notes || "");
      }
    } catch {
      toast.error("Failed to load meeting details");
    } finally {
      setLoading(false);
    }
  }, [meetingId]);

  useEffect(() => {
    loadMeetingData();
  }, [loadMeetingData]);

  // Handle Search in Transcript
  useEffect(() => {
    if (!meeting) return;
    if (!transcriptSearch.trim()) {
      setFilteredSegments(meeting.transcript_segments);
      return;
    }

    const lower = transcriptSearch.toLowerCase();
    const matches = meeting.transcript_segments.filter(
      (s) =>
        s.text.toLowerCase().includes(lower) ||
        (s.speaker_name && s.speaker_name.toLowerCase().includes(lower))
    );
    setFilteredSegments(matches);
  }, [transcriptSearch, meeting]);

  // Helper to synthesize speech and audio feedback
  const playSoundForSegment = (text?: string) => {
    if (typeof window !== "undefined") {
      // 1. Play audible tone
      try {
        const win = window as unknown as { webkitAudioContext?: typeof AudioContext };
        const AudioCtx = window.AudioContext || win.webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(520, ctx.currentTime);
          gain.gain.setValueAtTime(0.15, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.4);
        }
      } catch {}

      // 2. Speak transcript text out loud
      if (text && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.05;
        window.speechSynthesis.speak(utterance);
      }
    }
  };

  // Audio seeking logic
  const handleSeekToMs = (targetMs: number) => {
    setCurrentTimeMs(targetMs);
    if (audioRef.current) {
      audioRef.current.currentTime = targetMs / 1000;
      if (!isPlaying) {
        audioRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
      }
    }

    // Scroll transcript segment into view & speak line
    const matchingSeg = meeting?.transcript_segments.find(
      (s) => s.start_ms <= targetMs && s.end_ms >= targetMs
    );

    if (matchingSeg) {
      playSoundForSegment(`${matchingSeg.speaker_name || "Speaker"} says: ${matchingSeg.text}`);
      if (segmentRefs.current[matchingSeg.id]) {
        segmentRefs.current[matchingSeg.id]?.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
        });
      }
    } else {
      playSoundForSegment();
    }
  };

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
      const matchingSeg = activeSegment || meeting?.transcript_segments[0];
      if (matchingSeg) {
        playSoundForSegment(`${matchingSeg.speaker_name || "Speaker"} says: ${matchingSeg.text}`);
      } else {
        playSoundForSegment();
      }
    }
  };

  const handleAudioTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTimeMs(Math.floor(audioRef.current.currentTime * 1000));
    }
  };

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newSeconds = parseFloat(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = newSeconds;
    }
    setCurrentTimeMs(Math.floor(newSeconds * 1000));
  };

  // Toggle Action Item Checkbox
  const handleToggleActionItem = async (item: ActionItem) => {
    if (!meeting) return;
    const newStatus = !item.is_complete;

    // Optimistic UI Update
    setMeeting({
      ...meeting,
      action_items: meeting.action_items.map((ai) =>
        ai.id === item.id ? { ...ai, is_complete: newStatus } : ai
      ),
    });

    try {
      await updateActionItem(item.id, { is_complete: newStatus });
      toast.success(
        newStatus ? `Completed: "${item.text}"` : `Reopened: "${item.text}"`,
        {
          style: { border: "1px solid #7C5CFF", color: "#1A1A2E" },
          iconTheme: { primary: "#7C5CFF", secondary: "#FFFAEE" },
        }
      );
    } catch {
      toast.error("Failed to update action item");
      loadMeetingData();
    }
  };

  // Add Action Item
  const handleAddActionItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newActionText.trim() || !meeting) return;

    try {
      const created = await createActionItem({
        meeting_id: meeting.id,
        text: newActionText.trim(),
        assignee_name: newActionAssignee.trim() || "Unassigned",
        timestamp_ms: currentTimeMs,
      });

      setMeeting({
        ...meeting,
        action_items: [...meeting.action_items, created],
      });

      setNewActionText("");
      setNewActionAssignee("");
      toast.success("Action item added!", {
        style: { border: "1px solid #7C5CFF", color: "#1A1A2E" },
        iconTheme: { primary: "#7C5CFF", secondary: "#FFFAEE" },
      });
    } catch {
      toast.error("Failed to add action item");
    }
  };

  // Save Custom Notes
  const handleSaveNotes = async () => {
    if (!meeting) return;
    setIsSavingNotes(true);
    try {
      await updateMeeting(meeting.id, { custom_notes: customNotes });
      toast.success("Custom notes saved!", {
        style: { border: "1px solid #7C5CFF", color: "#1A1A2E" },
        iconTheme: { primary: "#7C5CFF", secondary: "#FFFAEE" },
      });
    } catch {
      toast.error("Failed to save notes");
    } finally {
      setIsSavingNotes(false);
    }
  };

  const handleDeleteMeeting = async () => {
    if (!meeting) return;
    if (!confirm(`Are you sure you want to delete "${meeting.title}"?`)) return;

    try {
      await deleteMeeting(meeting.id);
      toast.success("Meeting deleted");
      router.push("/dashboard");
    } catch {
      toast.error("Failed to delete meeting");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-wisp-bg font-sans flex flex-col">
        <TopBar breadcrumbTitle="Loading..." />
        <div className="max-w-7xl w-full mx-auto px-6 py-12 flex items-center justify-center">
          <div className="flex items-center space-x-3 text-wisp-primary font-semibold">
            <Sparkles className="w-6 h-6 animate-spin" />
            <span>Loading meeting transcription & summary...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!meeting) {
    return (
      <div className="min-h-screen bg-wisp-bg font-sans flex flex-col">
        <TopBar breadcrumbTitle="Meeting Not Found" />
        <div className="max-w-7xl w-full mx-auto px-6 py-12 text-center">
          <h2 className="text-xl font-bold text-wisp-heading mb-4">
            Meeting Not Found
          </h2>
          <Link
            href="/dashboard"
            className="inline-flex items-center space-x-2 text-sm font-semibold text-wisp-primary hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Dashboard</span>
          </Link>
        </div>
      </div>
    );
  }

  // Active segment identification
  const activeSegment = meeting.transcript_segments.find(
    (s) => currentTimeMs >= s.start_ms && currentTimeMs <= s.end_ms
  );

  // Group action items by assignee
  const groupedActionItems: { [key: string]: ActionItem[] } = {};
  meeting.action_items.forEach((item) => {
    const key = item.assignee_name || "Unassigned";
    if (!groupedActionItems[key]) groupedActionItems[key] = [];
    groupedActionItems[key].push(item);
  });

  return (
    <div className="min-h-screen bg-wisp-bg font-sans flex flex-col">
      <Toaster position="bottom-right" />

      {/* Top Header Bar */}
      <TopBar
        breadcrumbTitle={`Meetings / ${meeting.title}`}
        isRecording={true}
      />

      {/* Audio Element */}
      <audio
        ref={audioRef}
        src={SAMPLE_AUDIO_URL}
        onTimeUpdate={handleAudioTimeUpdate}
        onEnded={() => setIsPlaying(false)}
      />

      {/* Page Title Row */}
      <div className="bg-white border-b border-wisp-border px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <Link
              href="/dashboard"
              className="p-1.5 rounded-lg text-wisp-secondary hover:text-wisp-heading hover:bg-gray-100 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-xl font-bold text-wisp-heading tracking-tight">
                {meeting.title}
              </h1>
              <div className="flex items-center space-x-3 text-xs text-wisp-secondary mt-0.5">
                <span>{meeting.date}</span>
                <span>•</span>
                <span>{formatSecondsToTime(meeting.duration_seconds)}</span>
                <span>•</span>
                <span>{meeting.participants.map((p) => p.name).join(", ")}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => {
                navigator.clipboard.writeText(window.location.href);
                toast.success("Meeting link copied to clipboard!");
              }}
              className="px-3 py-1.5 rounded-xl border border-wisp-border text-xs font-semibold text-wisp-secondary hover:text-wisp-heading hover:bg-gray-50 transition-colors flex items-center space-x-1.5"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share</span>
            </button>
            <button
              onClick={handleDeleteMeeting}
              className="p-2 rounded-xl border border-wisp-border text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
              title="Delete meeting"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Two-Column Main Layout */}
      <main className="max-w-7xl w-full mx-auto px-6 py-6 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN (~60% width): Media Player + Interactive Transcript Panel */}
        <div className="lg:col-span-7 flex flex-col space-y-6">
          
          {/* HTML5 Media Player Panel */}
          <div className="bg-white rounded-2xl border border-wisp-border p-5 shadow-xs flex flex-col space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 text-xs font-bold text-wisp-heading uppercase tracking-wider">
                <Sparkles className="w-4 h-4 text-wisp-primary" />
                <span>AI Meeting Audio Player</span>
              </div>
              <span className="text-xs font-mono font-semibold text-wisp-secondary">
                {formatMsToTime(currentTimeMs)} / {formatSecondsToTime(durationSeconds)}
              </span>
            </div>

            {/* Custom Seek Bar */}
            <div className="space-y-1.5">
              <input
                type="range"
                min={0}
                max={durationSeconds}
                step={0.1}
                value={currentTimeMs / 1000}
                onChange={handleSliderChange}
                className="w-full accent-wisp-primary h-2 bg-purple-100 rounded-lg cursor-pointer appearance-none"
              />
            </div>

            {/* Controls Row */}
            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center space-x-3">
                <button
                  onClick={togglePlay}
                  className="w-11 h-11 rounded-full bg-gradient-to-tr from-wisp-primary to-wisp-primaryHover text-white flex items-center justify-center shadow-md hover:scale-105 transition-transform"
                >
                  {isPlaying ? (
                    <Pause className="w-5 h-5 fill-white" />
                  ) : (
                    <Play className="w-5 h-5 fill-white ml-0.5" />
                  )}
                </button>

                <button
                  onClick={() => handleSeekToMs(Math.max(0, currentTimeMs - 10000))}
                  className="px-2.5 py-1 rounded-lg text-xs font-semibold text-wisp-secondary hover:bg-gray-100 transition-colors"
                >
                  -10s
                </button>

                <button
                  onClick={() => handleSeekToMs(currentTimeMs + 10000)}
                  className="px-2.5 py-1 rounded-lg text-xs font-semibold text-wisp-secondary hover:bg-gray-100 transition-colors"
                >
                  +10s
                </button>
              </div>

              {/* Volume / Status */}
              <div className="flex items-center space-x-2 text-xs text-wisp-secondary font-medium">
                <button
                  onClick={() => {
                    if (audioRef.current) {
                      audioRef.current.muted = !isMuted;
                      setIsMuted(!isMuted);
                    }
                  }}
                  className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500"
                >
                  {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
                <span className="hidden sm:inline-block text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                  Interactive Audio Sync
                </span>
              </div>
            </div>
          </div>

          {/* Transcript Panel */}
          <div className="bg-white rounded-2xl border border-wisp-border shadow-xs flex flex-col flex-1 min-h-[480px]">
            {/* Transcript Header & Search */}
            <div className="p-4 border-b border-wisp-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center space-x-2">
                <FileText className="w-5 h-5 text-wisp-primary" />
                <h3 className="font-bold text-base text-wisp-heading">Transcript</h3>
                <span className="text-xs text-wisp-secondary bg-purple-50 px-2 py-0.5 rounded-full border border-purple-100 font-semibold">
                  {filteredSegments.length} Segments
                </span>
              </div>

              {/* Transcript Search Box */}
              <div className="relative w-full sm:w-64">
                <input
                  type="text"
                  value={transcriptSearch}
                  onChange={(e) => setTranscriptSearch(e.target.value)}
                  placeholder="Search transcript..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-wisp-border bg-gray-50 text-xs text-wisp-heading placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-wisp-primary/40 transition-all"
                />
                <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5" />
              </div>
            </div>

            {/* Scrollable Segment List */}
            <div className="p-4 space-y-3 overflow-y-auto max-h-[580px] flex-1">
              {filteredSegments.length === 0 ? (
                <div className="text-center py-12 text-wisp-secondary text-sm">
                  No transcript segments match your search.
                </div>
              ) : (
                filteredSegments.map((segment) => {
                  const isActive = activeSegment?.id === segment.id;
                  const speakerColor = segment.speaker_color || "#7C5CFF";
                  const speakerInitials = (segment.speaker_name || "S")
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .substring(0, 2)
                    .toUpperCase();

                  return (
                    <div
                      key={segment.id}
                      ref={(el) => {
                        segmentRefs.current[segment.id] = el;
                      }}
                      className={`p-3.5 rounded-xl transition-all border ${
                        isActive
                          ? "bg-wisp-highlight border-wisp-primary/40 shadow-xs"
                          : "bg-white border-transparent hover:bg-gray-50 hover:border-wisp-border"
                      }`}
                    >
                      <div className="flex items-start space-x-3">
                        {/* Speaker Avatar Circle */}
                        <div
                          style={{ backgroundColor: speakerColor }}
                          className="w-8 h-8 rounded-full text-white text-[11px] font-bold flex items-center justify-center shrink-0 shadow-xs mt-0.5"
                        >
                          {speakerInitials}
                        </div>

                        {/* Segment Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-bold text-xs text-wisp-heading">
                              {segment.speaker_name || "Speaker"}
                            </span>

                            {/* Clickable Blue Timestamp */}
                            <button
                              onClick={() => handleSeekToMs(segment.start_ms)}
                              className="text-xs font-mono font-semibold text-wisp-timestamp underline hover:text-wisp-primary transition-colors"
                              title="Click to seek media player"
                            >
                              {formatMsToTime(segment.start_ms)}
                            </button>
                          </div>

                          <p className="text-sm text-wisp-heading leading-relaxed">
                            {segment.text}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (~40% width): 4 Pill Tabs Card */}
        <div className="lg:col-span-5 flex flex-col">
          <div className="bg-white rounded-2xl border border-wisp-border shadow-xs p-5 flex flex-col flex-1 min-h-[640px]">
            
            {/* 4 Pill Tabs Header */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-gray-100 rounded-xl mb-6 border border-wisp-border">
              {(
                [
                  { id: "overview", label: "Overview" },
                  { id: "bullet_points", label: "Bullets" },
                  { id: "action_items", label: "Action Items" },
                  { id: "custom_notes", label: "Notes" },
                ] as const
              ).map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as TabType)}
                    className={`py-2 px-2 rounded-lg text-xs font-bold transition-all text-center ${
                      isActive
                        ? "bg-wisp-primary text-white shadow-xs"
                        : "text-wisp-secondary hover:text-wisp-heading hover:bg-white/60"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* TAB CONTENT 1: OVERVIEW */}
            {activeTab === "overview" && (
              <div className="space-y-6 flex-1 animate-in fade-in duration-150">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-wisp-heading mb-2 flex items-center space-x-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-wisp-primary" />
                    <span>Executive Summary</span>
                  </h4>
                  <p className="text-sm text-wisp-heading leading-relaxed bg-purple-50/50 p-4 rounded-xl border border-purple-100 font-normal">
                    {meeting.summary?.overview_text || "No summary available."}
                  </p>
                </div>

                {/* Topics / Outline */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-wisp-heading mb-3 flex items-center space-x-1.5">
                    <Bookmark className="w-3.5 h-3.5 text-wisp-primary" />
                    <span>Key Topics & Agenda</span>
                  </h4>

                  <div className="space-y-2.5">
                    {meeting.topics.length === 0 ? (
                      <p className="text-xs text-wisp-secondary">No key topics indexed.</p>
                    ) : (
                      meeting.topics.map((topic) => (
                        <div
                          key={topic.id}
                          onClick={() => handleSeekToMs(topic.start_ms)}
                          className="p-3 rounded-xl border border-wisp-border hover:border-wisp-primary/40 bg-white hover:bg-purple-50/30 transition-all cursor-pointer flex items-center justify-between group"
                        >
                          <span className="text-sm font-semibold text-wisp-heading group-hover:text-wisp-primary transition-colors">
                            {topic.title}
                          </span>
                          <span className="text-xs font-mono font-semibold text-wisp-timestamp underline">
                            {formatMsToTime(topic.start_ms)}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* TAB CONTENT 2: BULLET POINTS */}
            {activeTab === "bullet_points" && (
              <div className="space-y-4 flex-1 animate-in fade-in duration-150">
                <h4 className="text-xs font-bold uppercase tracking-wider text-wisp-heading mb-2 flex items-center space-x-1.5">
                  <FileText className="w-3.5 h-3.5 text-wisp-primary" />
                  <span>Key Takeaways</span>
                </h4>

                <div className="space-y-3">
                  {meeting.summary?.bullet_points?.length ? (
                    meeting.summary.bullet_points.map((pt, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl border border-wisp-border bg-white flex items-start space-x-3 shadow-2xs"
                      >
                        <div className="w-6 h-6 rounded-full bg-purple-100 text-wisp-primary text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                          {idx + 1}
                        </div>
                        <p className="text-sm text-wisp-heading leading-relaxed">
                          {pt}
                        </p>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-wisp-secondary">No bullet points available.</p>
                  )}
                </div>
              </div>
            )}

            {/* TAB CONTENT 3: ACTION ITEMS */}
            {activeTab === "action_items" && (
              <div className="space-y-5 flex-1 flex flex-col justify-between animate-in fade-in duration-150">
                <div className="space-y-4 overflow-y-auto max-h-[420px] pr-1">
                  {Object.keys(groupedActionItems).length === 0 ? (
                    <p className="text-xs text-wisp-secondary">
                      No action items assigned yet. Add one below!
                    </p>
                  ) : (
                    Object.entries(groupedActionItems).map(([assignee, items]) => (
                      <div key={assignee} className="space-y-2">
                        <div className="flex items-center space-x-2 text-xs font-bold text-wisp-heading uppercase tracking-wider border-b border-gray-100 pb-1">
                          <User className="w-3.5 h-3.5 text-wisp-primary" />
                          <span>{assignee}</span>
                          <span className="text-gray-400 font-normal">({items.length})</span>
                        </div>

                        <div className="space-y-2">
                          {items.map((item) => (
                            <div
                              key={item.id}
                              className={`p-3 rounded-xl border transition-all flex items-start space-x-3 ${
                                item.is_complete
                                  ? "bg-gray-50 border-gray-200 opacity-75"
                                  : "bg-white border-wisp-border hover:border-wisp-primary/40 shadow-2xs"
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={item.is_complete}
                                onChange={() => handleToggleActionItem(item)}
                                className="w-4 h-4 mt-0.5 rounded-md accent-wisp-primary cursor-pointer"
                              />

                              <div className="flex-1 min-w-0">
                                <p
                                  className={`text-xs font-medium leading-normal ${
                                    item.is_complete
                                      ? "line-through text-gray-400"
                                      : "text-wisp-heading"
                                  }`}
                                >
                                  {item.text}
                                </p>

                                <button
                                  onClick={() => handleSeekToMs(item.timestamp_ms)}
                                  className="text-[11px] font-mono font-semibold text-wisp-timestamp underline hover:text-wisp-primary mt-1 inline-block"
                                >
                                  {formatMsToTime(item.timestamp_ms)}
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Add Action Item Form */}
                <form
                  onSubmit={handleAddActionItem}
                  className="pt-3 border-t border-wisp-border space-y-2"
                >
                  <div className="text-xs font-bold text-wisp-heading uppercase tracking-wider">
                    Add Action Item
                  </div>
                  <input
                    type="text"
                    value={newActionText}
                    onChange={(e) => setNewActionText(e.target.value)}
                    placeholder="Task description..."
                    required
                    className="w-full px-3 py-2 rounded-xl border border-wisp-border text-xs text-wisp-heading focus:outline-none focus:ring-2 focus:ring-wisp-primary/40"
                  />
                  <div className="flex items-center space-x-2">
                    <input
                      type="text"
                      value={newActionAssignee}
                      onChange={(e) => setNewActionAssignee(e.target.value)}
                      placeholder="Assignee (e.g. Alex Rivera)"
                      className="w-full px-3 py-1.5 rounded-xl border border-wisp-border text-xs text-wisp-heading focus:outline-none focus:ring-2 focus:ring-wisp-primary/40"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-xl bg-wisp-primary text-white text-xs font-semibold hover:bg-wisp-primaryHover transition-colors flex items-center space-x-1 shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add</span>
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* TAB CONTENT 4: CUSTOM NOTES */}
            {activeTab === "custom_notes" && (
              <div className="space-y-4 flex-1 flex flex-col justify-between animate-in fade-in duration-150">
                <div className="flex-1 flex flex-col">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-wisp-heading mb-2 flex items-center space-x-1.5">
                    <Edit2 className="w-3.5 h-3.5 text-wisp-primary" />
                    <span>Personal Meeting Notes</span>
                  </h4>
                  <textarea
                    rows={12}
                    value={customNotes}
                    onChange={(e) => setCustomNotes(e.target.value)}
                    placeholder="Add your scratchpad notes, key follow-ups, or custom annotations here..."
                    className="w-full p-4 rounded-xl border border-wisp-border text-xs text-wisp-heading focus:outline-none focus:ring-2 focus:ring-wisp-primary/40 transition-all font-sans leading-relaxed flex-1 resize-none bg-gray-50/30"
                  />
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    onClick={handleSaveNotes}
                    disabled={isSavingNotes}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-wisp-primary to-wisp-primaryHover text-white text-xs font-semibold hover:opacity-95 transition-all shadow-md flex items-center space-x-2 disabled:opacity-50"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{isSavingNotes ? "Saving..." : "Save Notes"}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
