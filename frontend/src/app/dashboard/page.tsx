"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Plus,
  Clock,
  Calendar,
  CheckCircle2,
  FileText,
  Trash2,
  Sparkles,
  ArrowUpDown,
  Radio,
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import TopBar from "@/components/TopBar";
import NewMeetingModal from "@/components/NewMeetingModal";
import {
  fetchMeetings,
  deleteMeeting,
  MeetingListItem,
  formatSecondsToTime,
} from "@/lib/api";

const AVATAR_COLORS = [
  "bg-purple-500",
  "bg-pink-500",
  "bg-emerald-500",
  "bg-amber-500",
  "bg-blue-500",
  "bg-indigo-500",
];

export default function DashboardPage() {
  const router = useRouter();
  const [meetings, setMeetings] = useState<MeetingListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOrder, setSortOrder] = useState<"recent" | "oldest">("recent");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const loadMeetings = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchMeetings(searchQuery, sortOrder);
      setMeetings(data);
    } catch {
      toast.error("Failed to load meetings list");
    } finally {
      setLoading(false);
    }
  }, [searchQuery, sortOrder]);

  useEffect(() => {
    loadMeetings();
  }, [loadMeetings]);

  const handleDelete = async (e: React.MouseEvent, id: number, title: string) => {
    e.stopPropagation();
    if (!confirm(`Are you sure you want to delete "${title}"?`)) return;

    try {
      await deleteMeeting(id);
      toast.success(`Deleted "${title}"`, {
        style: {
          border: "1px solid #7C5CFF",
          padding: "12px 16px",
          color: "#1A1A2E",
        },
        iconTheme: {
          primary: "#7C5CFF",
          secondary: "#FFFAEE",
        },
      });
      loadMeetings();
    } catch {
      toast.error("Failed to delete meeting");
    }
  };

  return (
    <div className="min-h-screen bg-wisp-bg font-sans flex flex-col">
      <Toaster position="bottom-right" />

      {/* Top Header */}
      <TopBar
        breadcrumbTitle="All Meetings"
        onNewMeetingClick={() => setIsModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="max-w-7xl w-full mx-auto px-6 py-8 flex-1">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-wisp-heading tracking-tight flex items-center space-x-3">
              <span>Meetings</span>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-purple-100 text-wisp-primary border border-purple-200">
                {meetings.length} Recorded
              </span>
            </h1>
            <p className="text-sm text-wisp-secondary mt-1">
              Browse, search, and manage your AI-transcribed meeting recordings and notes
            </p>
          </div>

          <div className="flex items-center space-x-3">
            {/* Search Input */}
            <div className="relative w-full md:w-72">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search meetings, topics..."
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-wisp-border bg-white text-sm text-wisp-heading placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-wisp-primary/40 transition-all shadow-xs"
              />
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            </div>

            {/* Sort Toggle */}
            <button
              onClick={() => setSortOrder(sortOrder === "recent" ? "oldest" : "recent")}
              title="Toggle Sort Order"
              className="p-2.5 rounded-xl bg-white border border-wisp-border text-wisp-secondary hover:text-wisp-heading transition-colors shadow-xs flex items-center space-x-1.5 text-xs font-semibold"
            >
              <ArrowUpDown className="w-3.5 h-3.5" />
              <span className="hidden sm:inline capitalize">{sortOrder}</span>
            </button>

            {/* New Meeting Button */}
            <button
              onClick={() => setIsModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-wisp-primary to-wisp-primaryHover text-white text-sm font-semibold hover:opacity-95 transition-all shadow-md flex items-center space-x-2 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>New Meeting</span>
            </button>
          </div>
        </div>

        {/* Meetings List Card Container */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-24 rounded-2xl bg-white border border-wisp-border animate-pulse p-6"
              />
            ))}
          </div>
        ) : meetings.length === 0 ? (
          <div className="bg-white rounded-2xl border border-wisp-border p-12 text-center shadow-xs">
            <div className="w-12 h-12 rounded-full bg-purple-100 text-wisp-primary mx-auto flex items-center justify-center mb-3">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-wisp-heading mb-1">
              No meetings found
            </h3>
            <p className="text-sm text-wisp-secondary max-w-md mx-auto mb-6">
              {searchQuery
                ? `No meetings matching "${searchQuery}". Try a different keyword.`
                : "You haven't recorded any meetings yet. Click 'New Meeting' to get started."}
            </p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-wisp-primary to-wisp-primaryHover text-white text-sm font-semibold hover:opacity-95 transition-all shadow-md inline-flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>Create First Meeting</span>
            </button>
          </div>
        ) : (
          <div className="space-y-3.5">
            {meetings.map((meeting) => (
              <div
                key={meeting.id}
                onClick={() => router.push(`/meetings/${meeting.id}`)}
                className="bg-white rounded-2xl border border-wisp-border p-5 hover:border-wisp-primary/50 hover:shadow-md transition-all cursor-pointer group flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start space-x-4">
                  {/* Meeting Icon / Visual Badge */}
                  <div className="w-11 h-11 rounded-xl bg-purple-50 border border-purple-100 text-wisp-primary flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <Radio className="w-5 h-5 text-wisp-primary" />
                  </div>

                  <div>
                    <h2 className="text-base font-bold text-wisp-heading group-hover:text-wisp-primary transition-colors">
                      {meeting.title}
                    </h2>

                    <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-wisp-secondary font-medium">
                      <span className="flex items-center space-x-1">
                        <Calendar className="w-3.5 h-3.5 text-gray-400" />
                        <span>{meeting.date}</span>
                      </span>

                      <span className="text-gray-300">•</span>

                      <span className="flex items-center space-x-1">
                        <Clock className="w-3.5 h-3.5 text-gray-400" />
                        <span>{formatSecondsToTime(meeting.duration_seconds)}</span>
                      </span>

                      <span className="text-gray-300">•</span>

                      <span className="flex items-center space-x-1">
                        <FileText className="w-3.5 h-3.5 text-gray-400" />
                        <span>{meeting.transcript_segments_count} segments</span>
                      </span>

                      <span className="text-gray-300">•</span>

                      <span className="flex items-center space-x-1 text-emerald-600">
                        <CheckCircle2 className="w-3.5 h-3.5 text-wisp-success" />
                        <span>{meeting.action_items_count} action items</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right side: Participant Overlapping Avatars & Actions */}
                <div className="flex items-center justify-between sm:justify-end space-x-6 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100">
                  {/* Overlapping Avatar Stack */}
                  <div className="flex items-center -space-x-2 overflow-hidden">
                    {meeting.participants.map((p, idx) => {
                      const color = AVATAR_COLORS[idx % AVATAR_COLORS.length];
                      const initials = p.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .substring(0, 2)
                        .toUpperCase();
                      return (
                        <div
                          key={p.id || idx}
                          title={p.name}
                          className={`inline-block h-8 w-8 rounded-full ring-2 ring-white text-white ${color} text-[10px] font-bold flex items-center justify-center shadow-xs`}
                        >
                          {initials}
                        </div>
                      );
                    })}
                  </div>

                  {/* Actions */}
                  <button
                    onClick={(e) => handleDelete(e, meeting.id, meeting.title)}
                    title="Delete meeting"
                    className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors opacity-80 group-hover:opacity-100"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* New Meeting Modal */}
      <NewMeetingModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
