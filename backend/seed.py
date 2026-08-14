import os
from datetime import datetime, timedelta
from database import engine, SessionLocal, Base
import models

def seed():
    # Re-create all tables cleanly
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()

    print("Seeding database...")

    # Data for 5 meetings
    meetings_data = [
        {
            "title": "Q3 Product Roadmap & Feature Prioritization",
            "date": "Aug 12, 2026",
            "duration_seconds": 1240, # ~20 mins
            "participants": ["Sarah Chen", "Alex Rivera", "David Kim"],
            "speakers": [
                {"name": "Sarah Chen", "color": "#7C5CFF"},
                {"name": "Alex Rivera", "color": "#EC4899"},
                {"name": "David Kim", "color": "#10B981"},
            ],
            "segments": [
                ("Sarah Chen", 0, 12000, "Good morning team! Today we are reviewing the Q3 product roadmap and finalizing our sprint scope."),
                ("Alex Rivera", 13000, 24000, "Thanks Sarah. On the frontend side, we've prototyped the new live transcription view with real-time seek."),
                ("David Kim", 25000, 38000, "That sounds awesome. From backend engineering, our WebSockets pipeline for audio streaming is hitting sub-200ms latency."),
                ("Sarah Chen", 39000, 52000, "Impressive work David! How are we handling speaker diarization during live recording?"),
                ("David Kim", 53000, 68000, "We integrated PyAnnote audio with clustering. It reliably separates up to 5 speakers in standard acoustic rooms."),
                ("Alex Rivera", 69000, 83000, "We should make sure the UI highlights active speaker segments smoothly without layout shifts."),
                ("Sarah Chen", 84000, 98000, "Agreed. What about export formats? Customers are requesting PDF and Markdown summary exports."),
                ("Alex Rivera", 99000, 115000, "I can implement the export modal with custom template selections by this Thursday."),
                ("David Kim", 116000, 132000, "I'll add an API endpoint GET /meetings/{id}/export?format=pdf to render formatted templates on server."),
                ("Sarah Chen", 133000, 149000, "Great! Next topic is action item tracking. Are action items synced with Jira or Linear?"),
                ("Alex Rivera", 15000, 166000, "Linear integration is complete; Jira OAuth integration needs 2 more days of testing."),
                ("David Kim", 167000, 185000, "We also added automated webhook triggers whenever an action item is checked off."),
                ("Sarah Chen", 186000, 202000, "Perfect. Let's make sure test coverage stays above 85% for all endpoint handlers."),
                ("Alex Rivera", 203000, 218000, "I'll add Jest unit tests for the transcript search highlighting component."),
                ("David Kim", 219000, 235000, "And I will write pytest integration benchmarks for batch meeting processing."),
                ("Sarah Chen", 236000, 252000, "Excellent sync today. Let's recap the assigned action items before closing."),
                ("Alex Rivera", 253000, 268000, "I'll take ownership of the frontend export modal and search test suite."),
                ("David Kim", 269000, 285000, "I will finalize backend PDF export endpoints and complete Jira OAuth testing."),
                ("Sarah Chen", 286000, 300000, "Sounds like a solid plan. Thanks everyone! See you in sprint planning tomorrow."),
            ],
            "summary": {
                "overview": "The team reviewed Q3 roadmap priorities, focusing on live transcription rendering, low-latency audio streaming WebSockets, speaker diarization, and multi-format exports.",
                "bullet_points": [
                    "Frontend live transcription prototype with real-time seeking is complete.",
                    "Backend WebSockets pipeline achieved sub-200ms audio streaming latency.",
                    "Speaker diarization updated to PyAnnote audio with up to 5 speaker resolution.",
                    "Export features (PDF & Markdown) scheduled for release this Thursday.",
                    "Linear integration live; Jira integration undergoing final OAuth verification."
                ],
                "custom_notes": "Follow up with DevOps regarding WebSocket autoscaling on Kubernetes before heavy customer trial launch."
            },
            "topics": [
                {"title": "Q3 Roadmap & Live Transcription Demo", "start_ms": 0},
                {"title": "Speaker Diarization & Audio Streaming", "start_ms": 53000},
                {"title": "Export Features & Integrations (Linear/Jira)", "start_ms": 99000},
            ],
            "action_items": [
                {"text": "Implement PDF and Markdown export modal in frontend UI", "assignee": "Alex Rivera", "timestamp_ms": 99000, "is_complete": False},
                {"text": "Build backend endpoint GET /meetings/{id}/export", "assignee": "David Kim", "timestamp_ms": 116000, "is_complete": True},
                {"text": "Add Jest unit tests for transcript search component", "assignee": "Alex Rivera", "timestamp_ms": 203000, "is_complete": False},
                {"text": "Finalize Jira OAuth integration and automated webhooks", "assignee": "David Kim", "timestamp_ms": 167000, "is_complete": False},
            ]
        },
        {
            "title": "Engineering Architecture & Database Migration",
            "date": "Aug 11, 2026",
            "duration_seconds": 1450,
            "participants": ["Elena Rostova", "Marcus Vance"],
            "speakers": [
                {"name": "Elena Rostova", "color": "#F59E0B"},
                {"name": "Marcus Vance", "color": "#3B82F6"},
            ],
            "segments": [
                ("Elena Rostova", 0, 14000, "Welcome Marcus. Today we're mapping out our database migration strategy from SQLite to PostgreSQL for production."),
                ("Marcus Vance", 15000, 31000, "Right on schedule. SQLite has been fantastic for fast local development, but PostgreSQL gives us full JSONB indexing and concurrent writes."),
                ("Elena Rostova", 32000, 48000, "Exactly. We need to ensure Alembic migration scripts run zero-downtime schema updates."),
                ("Marcus Vance", 49000, 65000, "I've structured Alembic versions with transactional DDL. Table migrations for meetings and transcript segments are ready."),
                ("Elena Rostova", 66000, 81000, "What about full-text search? Should we leverage Postgres `tsvector` or stick with Elasticsearch?"),
                ("Marcus Vance", 82000, 99000, "Postgres `tsvector` with GIN indexes can query 500,000 transcript segments in under 12ms. No extra Elasticsearch cluster needed!"),
                ("Elena Rostova", 100000, 118000, "That drastically simplifies our infrastructure bill. Let's benchmark full-text queries under peak load."),
                ("Marcus Vance", 119000, 135000, "I will run locust load scripts targeting 1,000 concurrent searches against our benchmark DB."),
                ("Elena Rostova", 136000, 154000, "How are foreign key cascading deletes configured for transcript segments and summary records?"),
                ("Marcus Vance", 155000, 172000, "All dependent models use `ON DELETE CASCADE`, ensuring clean cleanup when a meeting is deleted."),
                ("Elena Rostova", 173000, 189000, "Great! Also ensure database connection pooling with SQLAlchemy QueuePool is set to 20 connections with 10 overflow."),
                ("Marcus Vance", 190000, 208000, "Configured and tested. Connection acquisition latency stays under 1ms under pool load."),
                ("Elena Rostova", 209000, 226000, "Awesome. Let's document the migration rollback steps in case of edge-case schema failures."),
                ("Marcus Vance", 227000, 245000, "I'll publish the playbook in Notion and conduct a dry run on staging this Friday evening."),
                ("Elena Rostova", 246000, 260000, "Sounds perfect Marcus. Appreciate your diligent work on this architecture setup!"),
            ],
            "summary": {
                "overview": "Architecture review focused on migrating production database to PostgreSQL, implementing Postgres tsvector full-text search, and establishing zero-downtime Alembic migration playbooks.",
                "bullet_points": [
                    "Alembic transactional schema migrations validated for all models.",
                    "Postgres GIN indexed tsvector full-text search chosen over Elasticsearch, cutting infra costs.",
                    "Cascading foreign key constraints verified for automatic clean deletion of meeting sub-resources.",
                    "SQLAlchemy QueuePool connection pool tuned to max 20 connections with 10 overflow.",
                    "Staging dry-run migration scheduled for Friday evening."
                ],
                "custom_notes": "Confirm staging backup snapshot is taken prior to Friday evening migration dry-run."
            },
            "topics": [
                {"title": "Postgres Migration Strategy & Alembic", "start_ms": 0},
                {"title": "Full-Text Search Benchmarking (tsvector vs Elasticsearch)", "start_ms": 82000},
                {"title": "Connection Pooling & Staging Dry Run", "start_ms": 173000},
            ],
            "action_items": [
                {"text": "Run Locust load tests for Postgres transcript full-text search queries", "assignee": "Marcus Vance", "timestamp_ms": 119000, "is_complete": True},
                {"text": "Write database rollback playbook in Notion", "assignee": "Marcus Vance", "timestamp_ms": 227000, "is_complete": False},
                {"text": "Verify staging backup snapshots before dry run", "assignee": "Elena Rostova", "timestamp_ms": 246000, "is_complete": True},
            ]
        },
        {
            "title": "Customer Success Onboarding Sync - Acme Corp",
            "date": "Aug 10, 2026",
            "duration_seconds": 1180,
            "participants": ["Jessica Wu", "Brian Miller", "Claire Davenport"],
            "speakers": [
                {"name": "Jessica Wu", "color": "#14B8A6"},
                {"name": "Brian Miller", "color": "#8B5CF6"},
                {"name": "Claire Davenport", "color": "#EF4444"},
            ],
            "segments": [
                ("Jessica Wu", 0, 11000, "Hi Brian and Claire! Welcome to Acme Corp's enterprise onboarding kick-off for Wisp."),
                ("Brian Miller", 12000, 27000, "Thanks Jessica! Our team at Acme is excited to deploy Wisp across our sales and customer care departments."),
                ("Claire Davenport", 28000, 44000, "We currently conduct over 300 client Zoom and Google Meet calls per week, so automated transcription will be huge."),
                ("Jessica Wu", 45000, 61000, "That's wonderful! Wisp seamlessly integrates with Google Meet and Zoom via our auto-joining calendar bot."),
                ("Brian Miller", 62000, 79000, "Can Wisp automatically push call key takeaways and action items into our CRM account notes?"),
                ("Jessica Wu", 80000, 97000, "Yes! We support bi-directional sync with Salesforce and HubSpot. Action items tagged to account owners update automatically."),
                ("Claire Davenport", 98000, 115000, "How do user permissions work for sensitive client discussions?"),
                ("Jessica Wu", 116000, 134000, "We offer Role-Based Access Control (RBAC) with workspace privacy boundaries, SSO SAML 2.0, and SOC2 Type II compliance."),
                ("Brian Miller", 135000, 152000, "That satisfies our enterprise security requirements. What is the timeline for onboarding our initial 50 licenses?"),
                ("Jessica Wu", 153000, 171000, "We can configure your SSO tenant today and conduct a 45-minute training workshop for your managers on Thursday."),
                ("Claire Davenport", 172000, 189000, "Great! I will gather the email roster of our initial team leads by tomorrow afternoon."),
                ("Brian Miller", 190000, 207000, "And I will connect our IT administrator with your security team for Okta SAML metadata exchange."),
                ("Jessica Wu", 208000, 225000, "Fantastic. We'll also provide custom AI prompt templates tailored specifically for B2B sales discovery calls."),
                ("Claire Davenport", 226000, 242000, "Custom templates will be incredibly useful for standardized note structure across reps."),
                ("Jessica Wu", 243000, 258000, "Looking forward to a smooth launch! I will email the follow-up calendar invites shortly."),
            ],
            "summary": {
                "overview": "Kick-off onboarding session with enterprise customer Acme Corp covering calendar bot integration, CRM sync with Salesforce/HubSpot, SAML SSO security setup, and training workshops.",
                "bullet_points": [
                    "Acme Corp onboarding 50 initial sales & care reps on Wisp platform.",
                    "Auto-joining calendar bot enabled for Zoom and Google Meet calls.",
                    "Salesforce and HubSpot CRM action item & notes integration configured.",
                    "Security compliance confirmed with SAML 2.0 SSO via Okta and SOC2 requirements.",
                    "Manager training workshop scheduled for Thursday morning."
                ],
                "custom_notes": "Send custom B2B sales discovery AI summary template guide to Claire before Thursday's session."
            },
            "topics": [
                {"title": "Acme Corp Use-Case & Integration Overview", "start_ms": 0},
                {"title": "CRM Sync & Enterprise Security (SSO/SOC2)", "start_ms": 62000},
                {"title": "Onboarding Timeline & Manager Training", "start_ms": 135000},
            ],
            "action_items": [
                {"text": "Exchange Okta SAML 2.0 SSO metadata with Acme IT team", "assignee": "Jessica Wu", "timestamp_ms": 190000, "is_complete": False},
                {"text": "Send email roster of 50 team leads for seat provision", "assignee": "Claire Davenport", "timestamp_ms": 172000, "is_complete": True},
                {"text": "Share B2B sales discovery AI summary template guide", "assignee": "Jessica Wu", "timestamp_ms": 208000, "is_complete": False},
                {"text": "Host 45-minute manager onboarding workshop", "assignee": "Jessica Wu", "timestamp_ms": 153000, "is_complete": False},
            ]
        },
        {
            "title": "Design System & UI Component Polish",
            "date": "Aug 09, 2026",
            "duration_seconds": 960,
            "participants": ["Mia Tanaka", "Alex Rivera"],
            "speakers": [
                {"name": "Mia Tanaka", "color": "#6366F1"},
                {"name": "Alex Rivera", "color": "#EC4899"},
            ],
            "segments": [
                ("Mia Tanaka", 0, 13000, "Hey Alex! Let's review the visual design polish for the Wisp web app."),
                ("Alex Rivera", 14000, 29000, "Hey Mia! I updated our Tailwind color configuration to match the exact hex tokens in Figma."),
                ("Mia Tanaka", 30000, 46000, "Awesome. The background color `#F7F6FB` gives a subtle lavender-white feel that makes the main panel cards pop."),
                ("Alex Rivera", 47000, 63000, "And our primary buttons use `#7C5CFF` with a smooth `#6C4FD1` gradient on hover."),
                ("Mia Tanaka", 64000, 81000, "Let's check the top bar header. Does it have the exact 60px height with crisp breadcrumb typography?"),
                ("Alex Rivera", 82000, 99000, "Yes! Top bar is fixed at 60px, displaying the purple spark icon, Wisp wordmark, and live breadcrumb text."),
                ("Mia Tanaka", 100000, 117000, "What about the 4 pill tabs on the meeting detail page? Overview, Bullet Points, Action Items, Custom Notes."),
                ("Alex Rivera", 118000, 135000, "Active tabs fill with purple `#7C5CFF` and white bold text. Inactive tabs maintain subtle gray border `#E5E3F0`."),
                ("Mia Tanaka", 136000, 154000, "The timestamp links look great in `#5B6EF5`. When users click a timestamp, the audio player seeks immediately."),
                ("Alex Rivera", 155000, 172000, "We also added smooth scrolling so the active transcript segment highlights in purple background and scrolls into view!"),
                ("Mia Tanaka", 173000, 189000, "That provides a super sleek experience! Make sure toast notifications use `react-hot-toast` with purple accent."),
                ("Alex Rivera", 190000, 205000, "Done! Toasts trigger on action item toggle, meeting creation, and note saves at the bottom right corner."),
                ("Mia Tanaka", 206000, 220000, "Fantastic work Alex. The product looks incredibly polished and premium!"),
            ],
            "summary": {
                "overview": "Design review aligning UI components with Wisp brand tokens, including background hues, button gradients, 4 pill tabs, audio player seeking, and toast notifications.",
                "bullet_points": [
                    "Tailwind theme updated with `#F7F6FB` background and `#7C5CFF` primary accent.",
                    "Fixed 60px top navigation bar implemented with breadcrumb context.",
                    "4 pill tabs component crafted with distinct active and outline states.",
                    "Timestamp click-to-seek functionality integrated with audio element.",
                    "Active transcript segment auto-scroll and highlight styling finalized."
                ],
                "custom_notes": "Verify dark mode contrast ratios meet WCAG AA standards for future theme iteration."
            },
            "topics": [
                {"title": "Wisp Color Tokens & Brand System", "start_ms": 0},
                {"title": "Top Bar & 4-Pill Detail Panel Tabs", "start_ms": 64000},
                {"title": "Transcript Interactive Seeking & Toast Feedback", "start_ms": 136000},
            ],
            "action_items": [
                {"text": "Ensure all interactive timestamps have blue #5B6EF5 styling", "assignee": "Alex Rivera", "timestamp_ms": 136000, "is_complete": True},
                {"text": "Verify react-hot-toast notifications match purple accent", "assignee": "Alex Rivera", "timestamp_ms": 173000, "is_complete": True},
                {"text": "Conduct WCAG AA accessibility contrast check across tabs", "assignee": "Mia Tanaka", "timestamp_ms": 206000, "is_complete": False},
            ]
        },
        {
            "title": "Weekly Growth & AI Transcription Performance Sync",
            "date": "Aug 08, 2026",
            "duration_seconds": 1320,
            "participants": ["Sarah Chen", "David Kim", "Jessica Wu"],
            "speakers": [
                {"name": "Sarah Chen", "color": "#7C5CFF"},
                {"name": "David Kim", "color": "#10B981"},
                {"name": "Jessica Wu", "color": "#14B8A6"},
            ],
            "segments": [
                ("Sarah Chen", 0, 12000, "Welcome everyone to our weekly growth and transcription performance review."),
                ("Jessica Wu", 13000, 28000, "Growth has been stellar this week! Weekly active meetings processed grew 34% week-over-week to 12,400 meetings."),
                ("Sarah Chen", 29000, 45000, "That's fantastic growth Jessica! David, how is our AI inference engine handling the spike in processing volume?"),
                ("David Kim", 46000, 64000, "Our Whisper v3 turbo batch pipeline is processing audio at 18x real-time speed with 98.2% Word Error Rate accuracy."),
                ("Jessica Wu", 65000, 83000, "Users are raving about the structured summary bullet points and automatic action item assignment."),
                ("Sarah Chen", 84000, 101000, "What is our average latency from meeting finish time to complete summary generation?"),
                ("David Kim", 102000, 119000, "Average latency is 14 seconds for a 30-minute meeting! That's 4x faster than competitors."),
                ("Sarah Chen", 120000, 137000, "Outstanding! Are there any bottleneck areas in audio upload chunking or transcription queueing?"),
                ("David Kim", 138000, 155000, "We added Redis Queue auto-scaling for GPU worker nodes when queue depth exceeds 50 jobs."),
                ("Jessica Wu", 156000, 174000, "From a growth perspective, our referral campaign offering 100 free AI minutes for every teammate invited is performing very well."),
                ("Sarah Chen", 175000, 192000, "Let's feature the referral banner on the dashboard page for all active workspace users."),
                ("David Kim", 193000, 210000, "I will add Redis cache warmers for popular meeting queries to keep API latency under 25ms."),
                ("Sarah Chen", 211000, 226000, "Awesome work team. Let's keep this momentum going into next week's feature release!"),
            ],
            "summary": {
                "overview": "Growth and performance meeting reporting 34% WoW meeting volume growth, 18x real-time transcription speeds with Whisper v3, and 14-second average summary turnaround.",
                "bullet_points": [
                    "Weekly active meetings processed expanded to 12,400 (34% WoW increase).",
                    "Whisper v3 turbo inference delivering 98.2% accuracy at 18x real-time speed.",
                    "Average summary delivery time benchmarked at 14 seconds per 30-minute recording.",
                    "Redis Queue GPU auto-scaling active to prevent job queuing spikes.",
                    "Referral campaign showing high viral coefficient among enterprise teams."
                ],
                "custom_notes": "Monitor GPU spot instance availability on AWS us-east-1 to ensure cost efficiency during volume peaks."
            },
            "topics": [
                {"title": "Weekly Volume Growth & Key Metrics", "start_ms": 0},
                {"title": "Whisper v3 Performance & Summary Latency", "start_ms": 46000},
                {"title": "Redis Queue GPU Auto-scaling & Referral Program", "start_ms": 138000},
            ],
            "action_items": [
                {"text": "Add Redis cache warmers for popular dashboard meeting queries", "assignee": "David Kim", "timestamp_ms": 193000, "is_complete": True},
                {"text": "Promote teammate referral program banner on frontend dashboard", "assignee": "Jessica Wu", "timestamp_ms": 175000, "is_complete": False},
                {"text": "Review GPU spot instance pricing models across AWS regions", "assignee": "David Kim", "timestamp_ms": 138000, "is_complete": False},
            ]
        }
    ]

    for mdata in meetings_data:
        meeting = models.Meeting(
            title=mdata["title"],
            date=mdata["date"],
            duration_seconds=mdata["duration_seconds"],
            created_at=datetime.utcnow() - timedelta(days=meetings_data.index(mdata))
        )
        db.add(meeting)
        db.flush()

        # Add participants
        p_objs = []
        for pname in mdata["participants"]:
            p = db.query(models.Participant).filter(models.Participant.name == pname).first()
            if not p:
                p = models.Participant(name=pname)
                db.add(p)
                db.flush()
            p_objs.append(p)
        meeting.participants = p_objs

        # Add speakers
        spk_map = {}
        for sdata in mdata["speakers"]:
            spk = models.Speaker(
                meeting_id=meeting.id,
                name=sdata["name"],
                color_hex=sdata["color"]
            )
            db.add(spk)
            db.flush()
            spk_map[sdata["name"]] = spk

        # Add segments
        for seq, (spk_name, start_ms, end_ms, text) in enumerate(mdata["segments"]):
            spk_obj = spk_map.get(spk_name)
            seg = models.TranscriptSegment(
                meeting_id=meeting.id,
                speaker_id=spk_obj.id if spk_obj else None,
                start_ms=start_ms,
                end_ms=end_ms,
                text=text,
                sequence=seq
            )
            db.add(seg)

        # Add summary
        sdata = mdata["summary"]
        summary = models.Summary(
            meeting_id=meeting.id,
            overview_text=sdata["overview"],
            bullet_points=sdata["bullet_points"],
            custom_notes=sdata["custom_notes"]
        )
        db.add(summary)

        # Add topics
        for tdata in mdata["topics"]:
            topic = models.Topic(
                meeting_id=meeting.id,
                title=tdata["title"],
                start_ms=tdata["start_ms"]
            )
            db.add(topic)

        # Add action items
        for adata in mdata["action_items"]:
            item = models.ActionItem(
                meeting_id=meeting.id,
                text=adata["text"],
                assignee_name=adata["assignee"],
                timestamp_ms=adata["timestamp_ms"],
                is_complete=adata["is_complete"]
            )
            db.add(item)

    db.commit()
    db.close()
    print("Database successfully seeded with 5 meetings!")

if __name__ == "__main__":
    seed()
