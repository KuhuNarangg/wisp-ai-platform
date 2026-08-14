from typing import List, Optional
from datetime import datetime
from pydantic import BaseModel, Field

class ParticipantSchema(BaseModel):
    id: int
    name: str

    class Config:
        from_attributes = True

class SpeakerSchema(BaseModel):
    id: int
    meeting_id: int
    name: str
    color_hex: str

    class Config:
        from_attributes = True

class TranscriptSegmentSchema(BaseModel):
    id: int
    meeting_id: int
    speaker_id: Optional[int] = None
    speaker_name: Optional[str] = None
    speaker_color: Optional[str] = None
    start_ms: int
    end_ms: int
    text: str
    sequence: int

    class Config:
        from_attributes = True

class SummarySchema(BaseModel):
    id: int
    meeting_id: int
    overview_text: str
    bullet_points: List[str]
    custom_notes: str

    class Config:
        from_attributes = True

class TopicSchema(BaseModel):
    id: int
    meeting_id: int
    title: str
    start_ms: int

    class Config:
        from_attributes = True

class ActionItemSchema(BaseModel):
    id: int
    meeting_id: int
    text: str
    assignee_name: str
    timestamp_ms: int
    is_complete: bool

    class Config:
        from_attributes = True

class MeetingListItemSchema(BaseModel):
    id: int
    title: str
    date: str
    duration_seconds: int
    created_at: datetime
    participants: List[ParticipantSchema] = []
    action_items_count: int = 0
    transcript_segments_count: int = 0

    class Config:
        from_attributes = True

class MeetingDetailSchema(BaseModel):
    id: int
    title: str
    date: str
    duration_seconds: int
    created_at: datetime
    participants: List[ParticipantSchema] = []
    speakers: List[SpeakerSchema] = []
    transcript_segments: List[TranscriptSegmentSchema] = []
    summary: Optional[SummarySchema] = None
    topics: List[TopicSchema] = []
    action_items: List[ActionItemSchema] = []

    class Config:
        from_attributes = True

class MeetingCreateSchema(BaseModel):
    title: str
    date: Optional[str] = None
    participants: List[str] = []
    raw_transcript: Optional[str] = None
    overview_text: Optional[str] = None

class MeetingUpdateSchema(BaseModel):
    title: Optional[str] = None
    date: Optional[str] = None
    custom_notes: Optional[str] = None
    overview_text: Optional[str] = None

class ActionItemCreateSchema(BaseModel):
    meeting_id: int
    text: str
    assignee_name: Optional[str] = "Unassigned"
    timestamp_ms: Optional[int] = 0

class ActionItemUpdateSchema(BaseModel):
    text: Optional[str] = None
    assignee_name: Optional[str] = None
    timestamp_ms: Optional[int] = None
    is_complete: Optional[bool] = None
