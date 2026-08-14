"use client";

import Link from "next/link";
import {
  Sparkles,
  Play,
  Search,
  CheckCircle2,
  Mic,
  ArrowRight,
  Zap,
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0d0d1a] text-white font-sans selection:bg-[#7C5CFF] selection:text-white flex flex-col">
      {/* Background Ambient Glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[500px] bg-gradient-to-b from-[#7C5CFF]/25 via-purple-600/10 to-transparent blur-3xl rounded-full" />
        <div className="absolute top-1/3 -left-40 w-96 h-96 bg-indigo-600/15 blur-3xl rounded-full" />
        <div className="absolute top-2/3 -right-40 w-96 h-96 bg-purple-600/15 blur-3xl rounded-full" />
      </div>

      {/* Top Nav Bar */}
      <header className="relative z-20 h-20 border-b border-white/10 max-w-7xl w-full mx-auto px-6 flex items-center justify-between">
        {/* Left: Brand Logo */}
        <Link href="/" className="flex items-center space-x-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#7C5CFF] to-[#9D85FF] flex items-center justify-center text-white shadow-lg shadow-purple-500/20 group-hover:scale-105 transition-transform">
            <Sparkles className="w-5 h-5 fill-white" />
          </div>
          <span className="font-extrabold text-2xl tracking-tight font-sans text-white">
            Wisp
          </span>
        </Link>

        {/* Center Nav Links */}
        <nav className="hidden md:flex items-center space-x-8 text-sm font-medium text-gray-300">
          <a href="#features" className="hover:text-white transition-colors">
            Product
          </a>
          <a href="#solutions" className="hover:text-white transition-colors">
            Solutions
          </a>
          <a href="#pricing" className="hover:text-white transition-colors">
            Pricing
          </a>
        </nav>

        {/* Right CTA Actions */}
        <div className="flex items-center space-x-3 sm:space-x-4">
          <Link
            href="/dashboard"
            className="text-sm font-medium text-gray-300 hover:text-white transition-colors hidden sm:inline-block"
          >
            Login
          </Link>

          <Link
            href="/dashboard"
            className="px-4 py-2 rounded-xl bg-white text-[#0d0d1a] font-semibold text-sm hover:bg-gray-100 transition-all shadow-sm"
          >
            Dashboard
          </Link>

          <Link
            href="/dashboard"
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#7C5CFF] to-[#6C4FD1] text-white font-semibold text-sm hover:opacity-95 transition-all shadow-lg shadow-purple-500/25 hidden sm:inline-flex items-center space-x-1.5"
          >
            <span>Get Started</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 pt-16 pb-20 px-6 text-center max-w-5xl mx-auto flex flex-col items-center">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-semibold text-purple-300 mb-8 backdrop-blur-md">
          <Sparkles className="w-3.5 h-3.5 text-[#7C5CFF]" />
          <span>Next-Gen AI Meeting Assistant</span>
        </div>

        <h1 className="text-4xl sm:text-6xl md:text-7xl font-black tracking-tight text-white max-w-4xl leading-[1.1] mb-6">
          The AI Assistant For Your{" "}
          <span className="bg-gradient-to-r from-[#9D85FF] via-[#7C5CFF] to-pink-400 bg-clip-text text-transparent">
            Meetings
          </span>
        </h1>

        <p className="text-lg sm:text-xl text-gray-300 max-w-2xl font-normal leading-relaxed mb-10">
          Transcribe, summarize, search, and analyze all your team conversations in real time with high precision speaker insights.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full max-w-md">
          <Link
            href="/dashboard"
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-[#7C5CFF] to-[#6C4FD1] text-white font-bold text-base hover:opacity-95 transition-all shadow-xl shadow-purple-500/30 flex items-center justify-center space-x-2 group"
          >
            <span>Get Started Free</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>

          <Link
            href="/dashboard"
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white/5 border border-white/15 text-white font-semibold text-base hover:bg-white/10 transition-all backdrop-blur-md flex items-center justify-center space-x-2"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>View Interactive Demo</span>
          </Link>
        </div>

        {/* App UI Preview Card Mockup */}
        <div className="mt-16 w-full max-w-5xl rounded-2xl border border-white/15 bg-[#14142b]/80 backdrop-blur-xl p-4 sm:p-6 shadow-2xl shadow-purple-900/40 text-left relative overflow-hidden group">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#7C5CFF] via-purple-400 to-pink-500" />
          
          {/* Mock Window Header */}
          <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-4">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-red-500/80" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
              <div className="w-3 h-3 rounded-full bg-green-500/80" />
              <span className="text-xs text-gray-400 font-mono ml-2">
                wisp.ai/meetings/1 — Q3 Product Roadmap & Sync
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                LIVE REC
              </span>
            </div>
          </div>

          {/* Mock Two-Column App UI */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            {/* Left Column: Player & Transcript */}
            <div className="md:col-span-7 bg-[#0d0d1a] rounded-xl border border-white/10 p-4 space-y-4">
              <div className="flex items-center justify-between text-xs text-gray-400">
                <span className="font-bold text-white flex items-center space-x-1.5">
                  <Mic className="w-3.5 h-3.5 text-[#7C5CFF]" />
                  <span>AI Audio Player</span>
                </span>
                <span className="font-mono text-purple-300 font-semibold">02:15 / 20:40</span>
              </div>
              <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
                <div className="w-1/4 h-full bg-[#7C5CFF] rounded-full" />
              </div>

              {/* Mock Transcript Lines */}
              <div className="space-y-3 pt-2">
                <div className="p-2.5 rounded-lg bg-[#7C5CFF]/15 border border-[#7C5CFF]/30">
                  <div className="flex items-center justify-between text-xs font-bold text-white mb-1">
                    <span className="text-purple-300">Sarah Chen</span>
                    <span className="text-[#5B6EF5] font-mono underline">00:12</span>
                  </div>
                  <p className="text-xs text-gray-200">
                    Good morning team! Today we are finalizing our Q3 sprint scope and live transcription seek bar.
                  </p>
                </div>

                <div className="p-2.5 rounded-lg bg-white/5 border border-white/5">
                  <div className="flex items-center justify-between text-xs font-bold text-white mb-1">
                    <span className="text-pink-400">Alex Rivera</span>
                    <span className="text-[#5B6EF5] font-mono underline">00:24</span>
                  </div>
                  <p className="text-xs text-gray-300">
                    On the frontend side, speaker avatars highlight automatically as audio plays.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column: 4 Pill Tabs Preview */}
            <div className="md:col-span-5 bg-[#0d0d1a] rounded-xl border border-white/10 p-4 flex flex-col justify-between">
              <div>
                <div className="grid grid-cols-4 gap-1 p-1 bg-white/5 rounded-lg mb-3 text-[10px] font-bold text-center">
                  <span className="bg-[#7C5CFF] text-white py-1 rounded">Overview</span>
                  <span className="text-gray-400 py-1">Bullets</span>
                  <span className="text-gray-400 py-1">Actions</span>
                  <span className="text-gray-400 py-1">Notes</span>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-bold text-white uppercase tracking-wider text-purple-400 flex items-center space-x-1">
                    <Sparkles className="w-3 h-3" />
                    <span>Executive Summary</span>
                  </div>
                  <p className="text-xs text-gray-300 leading-relaxed bg-white/5 p-2.5 rounded-lg border border-white/5">
                    Team reviewed Q3 roadmap priorities, focusing on live transcription WebSockets, low latency audio seek, and action item synchronization.
                  </p>
                </div>
              </div>

              <Link
                href="/dashboard"
                className="w-full mt-4 py-2 rounded-lg bg-[#7C5CFF]/20 border border-[#7C5CFF]/40 text-purple-300 text-xs font-bold text-center hover:bg-[#7C5CFF]/30 transition-colors block"
              >
                Launch Live App →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Highlights Section (White Background) */}
      <section id="features" className="relative z-10 bg-white text-[#1A1A2E] py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-[#7C5CFF] bg-purple-50 px-3 py-1 rounded-full border border-purple-100">
              Platform Capabilities
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-4 text-[#1A1A2E]">
              Everything You Need For Post-Meeting Productivity
            </h2>
            <p className="text-base text-gray-600 mt-3">
              Automate post-meeting summaries, extract action items, and search through transcripts effortlessly.
            </p>
          </div>

          {/* 2-Column Feature Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="p-8 rounded-2xl bg-[#F7F6FB] border border-[#E5E3F0] hover:border-[#7C5CFF]/40 transition-all group">
              <div className="w-12 h-12 rounded-xl bg-purple-100 text-[#7C5CFF] flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <Mic className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-[#1A1A2E] mb-2">
                High Quality Transcription
              </h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                Automatic speaker diarization with millisecond timestamp alignment. Easily follow along with colored speaker badges and interactive timeline seeking.
              </p>
            </div>

            <div className="p-8 rounded-2xl bg-[#F7F6FB] border border-[#E5E3F0] hover:border-[#7C5CFF]/40 transition-all group">
              <div className="w-12 h-12 rounded-xl bg-pink-100 text-pink-600 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-[#1A1A2E] mb-2">
                AI Summaries & Takeaways
              </h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                Instant executive overviews, key takeaways, and key topic outlines generated automatically from every meeting recording.
              </p>
            </div>

            <div className="p-8 rounded-2xl bg-[#F7F6FB] border border-[#E5E3F0] hover:border-[#7C5CFF]/40 transition-all group">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <Search className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-[#1A1A2E] mb-2">
                Powerful Transcript Search
              </h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                Find exact dialogue moments in seconds. Real-time keyword filtering highlights matching text segments and seeks directly to the exact audio moment.
              </p>
            </div>

            <div className="p-8 rounded-2xl bg-[#F7F6FB] border border-[#E5E3F0] hover:border-[#7C5CFF]/40 transition-all group">
              <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-[#1A1A2E] mb-2">
                Action Item Tracking
              </h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                Automatically extract tasks assigned to team members. Toggle completion status, jump to origin timestamps, and keep projects moving forward.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Footer Banner */}
      <section className="bg-gradient-to-r from-[#7C5CFF] to-[#6C4FD1] text-white py-16 px-6 text-center relative overflow-hidden">
        <div className="max-w-4xl mx-auto space-y-6">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Ready To Streamline Your Team Meetings?
          </h2>
          <p className="text-purple-100 text-base max-w-xl mx-auto">
            Experience Wisp today and convert raw conversations into actionable intelligence.
          </p>
          <Link
            href="/dashboard"
            className="inline-flex items-center space-x-2 px-8 py-3.5 rounded-xl bg-white text-[#7C5CFF] font-bold text-base hover:bg-gray-100 transition-all shadow-xl"
          >
            <span>Open Meetings Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#090912] border-t border-white/10 py-10 px-6 text-xs text-gray-400">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-[#7C5CFF]" />
            <span className="font-bold text-white text-sm">Wisp AI</span>
            <span>— AI Meeting Intelligence Platform</span>
          </div>
          <p>© 2026 Wisp Platform. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
