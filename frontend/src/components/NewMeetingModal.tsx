"use client";

import { useState } from "react";
import { X, Sparkles, Calendar, Users, Upload } from "lucide-react";
import toast from "react-hot-toast";
import { createMeeting } from "@/lib/api";
import { useRouter } from "next/navigation";

interface NewMeetingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function NewMeetingModal({ isOpen, onClose }: NewMeetingModalProps) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [participantsText, setParticipantsText] = useState("");
  const [transcriptText, setTranscriptText] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Please enter a meeting title");
      return;
    }

    setIsLoading(true);
    try {
      const participantsList = participantsText
        .split(",")
        .map((p) => p.trim())
        .filter(Boolean);

      const created = await createMeeting({
        title,
        date,
        participants: participantsList.length > 0 ? participantsList : ["Organizer", "Participant"],
        raw_transcript: transcriptText,
      });

      toast.success("Meeting created successfully!", {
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

      onClose();
      router.push(`/meetings/${created.id}`);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "Failed to create meeting";
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSamplePaste = () => {
    setTitle("Product Design & AI Feature Discovery");
    setDate("2026-08-14");
    setParticipantsText("Sarah Chen, Alex Rivera, David Kim");
    setTranscriptText(
      `Sarah Chen: Welcome everyone! Let's kick off our discovery session on the new Wisp dashboard features.\nAlex Rivera: Thanks Sarah. On the visual side, we've aligned the color palette with lavender accents and crisp pill tabs.\nDavid Kim: On the backend, transcript indexing is running with sub-second keyword search.\nSarah Chen: Fantastic progress. Let's make sure action item checkboxes toggle instantly.`
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl border border-wisp-border shadow-2xl w-full max-w-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-wisp-border flex items-center justify-between bg-purple-50/50">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-wisp-primary flex items-center justify-center text-white">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-wisp-heading font-sans">
                Create New Meeting
              </h3>
              <p className="text-xs text-wisp-secondary">
                Import transcript text or seed a custom session
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-gray-400 hover:text-wisp-heading hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-wisp-heading mb-1 uppercase tracking-wider">
                Meeting Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Q3 Sprint Planning"
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-wisp-border text-sm text-wisp-heading focus:outline-none focus:ring-2 focus:ring-wisp-primary/40 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-wisp-heading mb-1 uppercase tracking-wider">
                Date
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  placeholder="Aug 14, 2026"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-wisp-border text-sm text-wisp-heading focus:outline-none focus:ring-2 focus:ring-wisp-primary/40 transition-all pl-9"
                />
                <Calendar className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-wisp-heading mb-1 uppercase tracking-wider">
              Participants (Comma separated)
            </label>
            <div className="relative">
              <input
                type="text"
                value={participantsText}
                onChange={(e) => setParticipantsText(e.target.value)}
                placeholder="e.g. Sarah Chen, Alex Rivera, David Kim"
                className="w-full px-3.5 py-2.5 rounded-xl border border-wisp-border text-sm text-wisp-heading focus:outline-none focus:ring-2 focus:ring-wisp-primary/40 transition-all pl-9"
              />
              <Users className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold text-wisp-heading uppercase tracking-wider">
                Paste Transcript Text
              </label>
              <button
                type="button"
                onClick={handleSamplePaste}
                className="text-xs text-wisp-primary hover:underline font-medium"
              >
                Auto-fill Sample Data
              </button>
            </div>
            <textarea
              rows={6}
              value={transcriptText}
              onChange={(e) => setTranscriptText(e.target.value)}
              placeholder="Paste dialogue transcript here, formatted as:\nSpeaker Name: Speech segment...\nSpeaker Name: Response segment..."
              className="w-full p-3.5 rounded-xl border border-wisp-border text-sm text-wisp-heading font-mono focus:outline-none focus:ring-2 focus:ring-wisp-primary/40 transition-all resize-none"
            />
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-wisp-border">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-wisp-secondary hover:bg-gray-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-5 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-wisp-primary to-wisp-primaryHover hover:opacity-95 transition-all shadow-md flex items-center space-x-2 disabled:opacity-50"
            >
              <Upload className="w-4 h-4" />
              <span>{isLoading ? "Creating..." : "Save Meeting"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
