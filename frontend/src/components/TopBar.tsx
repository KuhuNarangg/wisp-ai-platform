"use client";

import Link from "next/link";
import { Sparkles, Search, Plus, Bell } from "lucide-react";

interface TopBarProps {
  breadcrumbTitle?: string;
  isRecording?: boolean;
  onNewMeetingClick?: () => void;
  onSearchClick?: () => void;
}

export default function TopBar({
  breadcrumbTitle = "All Meetings",
  isRecording = false,
  onNewMeetingClick,
  onSearchClick,
}: TopBarProps) {
  return (
    <header className="h-[60px] bg-white border-b border-wisp-border px-6 flex items-center justify-between sticky top-0 z-40 shadow-sm">
      {/* Left: Brand Logo & Breadcrumb */}
      <div className="flex items-center space-x-4">
        <Link href="/dashboard" className="flex items-center space-x-2 group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#7C5CFF] to-[#9D85FF] flex items-center justify-center text-white shadow-sm transition-transform group-hover:scale-105">
            <Sparkles className="w-4 h-4 fill-white" />
          </div>
          <span className="font-bold text-xl tracking-tight text-wisp-heading font-sans">
            Wisp
          </span>
        </Link>

        <div className="h-4 w-[1px] bg-gray-200" />

        <div className="flex items-center space-x-2 text-sm text-wisp-secondary font-medium">
          <span className="text-gray-400">#</span>
          <Link
            href="/dashboard"
            className="text-wisp-heading font-semibold max-w-[320px] sm:max-w-[450px] truncate hover:text-wisp-primary transition-colors"
          >
            {breadcrumbTitle}
          </Link>

          {isRecording && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-wisp-success border border-emerald-200 animate-pulse">
              <span className="w-1.5 h-1.5 rounded-full bg-wisp-success mr-1.5" />
              REC
            </span>
          )}
        </div>
      </div>

      {/* Right: Icon buttons */}
      <div className="flex items-center space-x-2">
        <button
          onClick={onSearchClick}
          title="Search"
          className="p-2 rounded-lg text-wisp-secondary hover:text-wisp-heading hover:bg-gray-100 transition-colors"
        >
          <Search className="w-4 h-4" />
        </button>

        <button
          onClick={onNewMeetingClick}
          title="New Meeting"
          className="p-2 rounded-lg text-wisp-secondary hover:text-wisp-heading hover:bg-gray-100 transition-colors"
        >
          <Plus className="w-4 h-4" />
        </button>

        <button
          title="Notifications"
          className="p-2 rounded-lg text-wisp-secondary hover:text-wisp-heading hover:bg-gray-100 transition-colors relative"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-wisp-primary" />
        </button>

        <div className="h-4 w-[1px] bg-gray-200 mx-1" />

        {/* Circular Avatar */}
        <div className="w-8 h-8 rounded-full bg-purple-100 border border-purple-200 text-wisp-primary font-bold flex items-center justify-center text-xs shadow-xs hover:ring-2 hover:ring-wisp-primary/30 transition-all cursor-pointer">
          KR
        </div>
      </div>
    </header>
  );
}
