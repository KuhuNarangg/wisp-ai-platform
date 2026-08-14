import os
import random
from typing import List, Optional
from fastapi import FastAPI, Depends, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import or_, desc, asc

import models
import schemas
from database import engine, get_db

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Wisp API", version="1.0.0")

cors_origins_env = os.getenv("CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000,*")
origins = [o.strip() for o in cors_origins_env.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins if origins else ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {
        "message": "Wisp AI Meeting Notes & Transcription API is running!",
        "docs": "/docs",
        "endpoints": {
            "meetings": "/api/meetings",
            "action_items": "/api/action-items"
        }
    }

SPEAKER_COLORS = [
    "#7C5CFF", "#EC4899", "#10B981", "#F59E0B", "#3B82F6",
    "#8B5CF6", "#14B8A6", "#EF4444", "#6366F1", "#06B6D4"
]

def format_segment_response(seg: models.TranscriptSegment) -> dict:
    return {
        "id": seg.id,
        "meeting_id": seg.meeting_id,
        "speaker_id": seg.speaker_id,
        "speaker_name": seg.speaker.name if seg.speaker else "Unknown",
        "speaker_color": seg.speaker.color_hex if seg.speaker else "#7C5CFF",
        "start_ms": seg.start_ms,
        "end_ms": seg.end_ms,
        "text": seg.text,
        "sequence": seg.sequence,
    }

def format_meeting_detail(meeting: models.Meeting) -> dict:
    segments = [format_segment_response(s) for s in sorted(meeting.transcript_segments, key=lambda x: x.sequence)]
    
    summary_data = None
    if meeting.summary:
        summary_data = {
            "id": meeting.summary.id,
            "meeting_id": meeting.summary.meeting_id,
            "overview_text": meeting.summary.overview_text or "",
            "bullet_points": meeting.summary.bullet_points or [],
            "custom_notes": meeting.summary.custom_notes or "",
        }

    return {
        "id": meeting.id,
        "title": meeting.title,
        "date": meeting.date,
        "duration_seconds": meeting.duration_seconds,
        "created_at": meeting.created_at,
        "participants": [{"id": p.id, "name": p.name} for p in meeting.participants],
        "speakers": [{"id": s.id, "meeting_id": s.meeting_id, "name": s.name, "color_hex": s.color_hex} for s in meeting.speakers],
        "transcript_segments": segments,
        "summary": summary_data,
        "topics": [{"id": t.id, "meeting_id": t.meeting_id, "title": t.title, "start_ms": t.start_ms} for t in meeting.topics],
        "action_items": [
            {
                "id": a.id,
                "meeting_id": a.meeting_id,
                "text": a.text,
                "assignee_name": a.assignee_name,
                "timestamp_ms": a.timestamp_ms,
                "is_complete": a.is_complete,
            }
            for a in meeting.action_items
        ],
    }

@app.get("/api/meetings")
def get_meetings(
    q: Optional[str] = Query(None),
    sort: Optional[str] = Query("recent"),
    db: Session = Depends(get_db)
):
    query = db.query(models.Meeting)
    
    if q:
        search_term = f"%{q}%"
        # Search in title, participant name, or transcript segments
        query = query.filter(
            or_(
                models.Meeting.title.ilike(search_term),
                models.Meeting.participants.any(models.Participant.name.ilike(search_term)),
                models.Meeting.transcript_segments.any(models.TranscriptSegment.text.ilike(search_term))
            )
        ).distinct()

    if sort == "recent":
        query = query.order_by(desc(models.Meeting.created_at), desc(models.Meeting.id))
    else:
        query = query.order_by(asc(models.Meeting.created_at))

    meetings = query.all()
    results = []
    for m in meetings:
        results.append({
            "id": m.id,
            "title": m.title,
            "date": m.date,
            "duration_seconds": m.duration_seconds,
            "created_at": m.created_at,
            "participants": [{"id": p.id, "name": p.name} for p in m.participants],
            "action_items_count": len(m.action_items),
            "transcript_segments_count": len(m.transcript_segments),
        })
    return results

@app.post("/api/meetings", status_code=status.HTTP_201_CREATED)
def create_meeting(payload: schemas.MeetingCreateSchema, db: Session = Depends(get_db)):
    title = payload.title.strip() if payload.title else "Untitled Meeting"
    date_str = payload.date if payload.date else "Today"

    meeting = models.Meeting(
        title=title,
        date=date_str,
        duration_seconds=0,
    )
    db.add(meeting)
    db.flush()

    # Process participants
    participants_objs = []
    for pname in payload.participants:
        clean_name = pname.strip()
        if not clean_name:
            continue
        p = db.query(models.Participant).filter(models.Participant.name == clean_name).first()
        if not p:
            p = models.Participant(name=clean_name)
            db.add(p)
            db.flush()
        participants_objs.append(p)
    meeting.participants = participants_objs

    # Parse raw_transcript into segments & speakers
    speaker_map = {}
    total_duration_ms = 0
    lines = [line.strip() for line in (payload.raw_transcript or "").split("\n") if line.strip()]

    current_ms = 0
    seq = 0

    if not lines:
        lines = [
            "Organizer: Welcome to the meeting!",
            "Team Member: Let's discuss our priorities and next steps.",
            "Organizer: Sounds good, let's wrap up by assigning action items."
        ]

    for line in lines:
        if ":" in line and not line.startswith("http"):
            parts = line.split(":", 1)
            speaker_name = parts[0].strip()
            text = parts[1].strip()
        else:
            speaker_name = participants_objs[0].name if participants_objs else "Speaker 1"
            text = line.strip()

        if not text:
            continue

        if speaker_name not in speaker_map:
            color = SPEAKER_COLORS[len(speaker_map) % len(SPEAKER_COLORS)]
            spk = models.Speaker(meeting_id=meeting.id, name=speaker_name, color_hex=color)
            db.add(spk)
            db.flush()
            speaker_map[speaker_name] = spk

        spk_obj = speaker_map[speaker_name]
        dur_ms = max(4000, len(text) * 120)
        end_ms = current_ms + dur_ms

        seg = models.TranscriptSegment(
            meeting_id=meeting.id,
            speaker_id=spk_obj.id,
            start_ms=current_ms,
            end_ms=end_ms,
            text=text,
            sequence=seq,
        )
        db.add(seg)
        current_ms = end_ms + 1000
        seq += 1

    total_duration_ms = current_ms
    meeting.duration_seconds = max(60, total_duration_ms // 1000)

    # Auto-generate summary
    overview = payload.overview_text or f"Summary of {title}. Key items were discussed including scope, deliverables, and assignments."
    bullet_pts = [
        f"Discussed core agenda and goals for {title}.",
        "Aligned on timeline and milestone updates.",
        "Identified critical blockers and delegated action items across team members."
    ]

    summary = models.Summary(
        meeting_id=meeting.id,
        overview_text=overview,
        bullet_points=bullet_pts,
        custom_notes="Notes captured during the meeting."
    )
    db.add(summary)

    # Auto-generate topics
    t1 = models.Topic(meeting_id=meeting.id, title="Introduction & Setup", start_ms=0)
    t2 = models.Topic(meeting_id=meeting.id, title="Core Discussion", start_ms=max(0, total_duration_ms // 3))
    t3 = models.Topic(meeting_id=meeting.id, title="Action Items & Wrap-up", start_ms=max(0, (2 * total_duration_ms) // 3))
    db.add_all([t1, t2, t3])

    # Auto-generate action item
    assignee = participants_objs[0].name if participants_objs else "Team Member"
    act = models.ActionItem(
        meeting_id=meeting.id,
        text=f"Follow up on action items discussed in {title}",
        assignee_name=assignee,
        timestamp_ms=max(0, total_duration_ms // 2),
        is_complete=False
    )
    db.add(act)

    db.commit()
    db.refresh(meeting)

    return format_meeting_detail(meeting)

@app.get("/api/meetings/{meeting_id}")
def get_meeting_by_id(meeting_id: int, db: Session = Depends(get_db)):
    meeting = db.query(models.Meeting).filter(models.Meeting.id == meeting_id).first()
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")
    return format_meeting_detail(meeting)

@app.put("/api/meetings/{meeting_id}")
def update_meeting(meeting_id: int, payload: schemas.MeetingUpdateSchema, db: Session = Depends(get_db)):
    meeting = db.query(models.Meeting).filter(models.Meeting.id == meeting_id).first()
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")

    if payload.title is not None:
        meeting.title = payload.title.strip()
    if payload.date is not None:
        meeting.date = payload.date.strip()

    if meeting.summary:
        if payload.custom_notes is not None:
            meeting.summary.custom_notes = payload.custom_notes
        if payload.overview_text is not None:
            meeting.summary.overview_text = payload.overview_text
    else:
        meeting.summary = models.Summary(
            meeting_id=meeting.id,
            overview_text=payload.overview_text or "",
            bullet_points=[],
            custom_notes=payload.custom_notes or "",
        )

    db.commit()
    db.refresh(meeting)
    return format_meeting_detail(meeting)

@app.delete("/api/meetings/{meeting_id}")
def delete_meeting(meeting_id: int, db: Session = Depends(get_db)):
    meeting = db.query(models.Meeting).filter(models.Meeting.id == meeting_id).first()
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")
    db.delete(meeting)
    db.commit()
    return {"success": True, "message": "Meeting deleted successfully"}

@app.get("/api/meetings/{meeting_id}/transcript/search")
def search_meeting_transcript(meeting_id: int, q: str = Query(""), db: Session = Depends(get_db)):
    meeting = db.query(models.Meeting).filter(models.Meeting.id == meeting_id).first()
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")

    if not q:
        return [format_segment_response(s) for s in sorted(meeting.transcript_segments, key=lambda x: x.sequence)]

    search_term = f"%{q}%"
    segments = db.query(models.TranscriptSegment).filter(
        models.TranscriptSegment.meeting_id == meeting_id,
        models.TranscriptSegment.text.ilike(search_term)
    ).order_by(models.TranscriptSegment.sequence).all()

    return [format_segment_response(s) for s in segments]

@app.post("/api/action-items", status_code=status.HTTP_201_CREATED)
def create_action_item(payload: schemas.ActionItemCreateSchema, db: Session = Depends(get_db)):
    meeting = db.query(models.Meeting).filter(models.Meeting.id == payload.meeting_id).first()
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")

    item = models.ActionItem(
        meeting_id=payload.meeting_id,
        text=payload.text,
        assignee_name=payload.assignee_name or "Unassigned",
        timestamp_ms=payload.timestamp_ms or 0,
        is_complete=False
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return {
        "id": item.id,
        "meeting_id": item.meeting_id,
        "text": item.text,
        "assignee_name": item.assignee_name,
        "timestamp_ms": item.timestamp_ms,
        "is_complete": item.is_complete,
    }

@app.put("/api/action-items/{item_id}")
def update_action_item(item_id: int, payload: schemas.ActionItemUpdateSchema, db: Session = Depends(get_db)):
    item = db.query(models.ActionItem).filter(models.ActionItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Action item not found")

    if payload.text is not None:
        item.text = payload.text
    if payload.assignee_name is not None:
        item.assignee_name = payload.assignee_name
    if payload.timestamp_ms is not None:
        item.timestamp_ms = payload.timestamp_ms
    if payload.is_complete is not None:
        item.is_complete = payload.is_complete

    db.commit()
    db.refresh(item)
    return {
        "id": item.id,
        "meeting_id": item.meeting_id,
        "text": item.text,
        "assignee_name": item.assignee_name,
        "timestamp_ms": item.timestamp_ms,
        "is_complete": item.is_complete,
    }

@app.delete("/api/action-items/{item_id}")
def delete_action_item(item_id: int, db: Session = Depends(get_db)):
    item = db.query(models.ActionItem).filter(models.ActionItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Action item not found")
    db.delete(item)
    db.commit()
    return {"success": True, "message": "Action item deleted"}
