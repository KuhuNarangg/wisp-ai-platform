# Wisp — AI Meeting Notes & Transcription Platform

**Wisp** is a full-stack AI meeting notes, transcription, and action item tracking platform styled after **Fireflies.ai**.

---

## 🌟 Key Features

1. **Meetings Dashboard (`/`)**:
   - Filter and search meetings by title, participant name, or transcript keyword.
   - Sort by recency.
   - Display participant overlapping avatar stacks, date, duration, segment count, and action item count.
   - Quick meeting creation and deletion.

2. **Interactive Meeting & Transcript Detail View (`/meetings/[id]`)**:
   - **HTML5 Audio Player**: Interactive seek bar with real-time timestamp synchronization.
   - **Transcript Panel**: Search box for real-time segment highlighting, speaker avatar colors, and **clickable blue timestamps** that seek the audio player.
   - **Active Segment Auto-Highlight**: Highlights currently playing transcript line as media progresses.

3. **4-Pill Right Panel Card**:
   - **Overview Tab**: Executive summary overview text + key topics/outline agenda with timestamp seek jumpers.
   - **Bullet Points Tab**: Styled key takeaway list.
   - **Action Items Tab**: Grouped by assignee, interactive check-boxes (persisted via `PUT /api/action-items/{id}`), timestamp jumpers, and ability to add new tasks.
   - **Custom Notes Tab**: Scratchpad textarea with instant persistence (`PUT /api/meetings/{id}`).

4. **Meeting Management (CRUD)**:
   - Create meetings via form or paste raw transcript text (auto-parses speakers and builds sequences).
   - Edit meeting notes and metadata.
   - Delete meetings with cascading removal of sub-resources.
   - Add, edit, and toggle completion of action items.

5. **Fireflies Visual Aesthetic**:
   - Light lavender background (`#F7F6FB`).
   - Primary purple gradient accent (`#7C5CFF` to `#6C4FD1`).
   - Sticky 60px TopBar with logo spark, wordmark, breadcrumbs, search, and notification bell.
   - Toast notifications (`react-hot-toast`) with purple accents for immediate feedback.

---

## 🏗 Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS, Lucide Icons, React Hot Toast.
- **Backend**: Python FastAPI, SQLAlchemy, SQLite (`db.sqlite3`), Pydantic v2.
- **API Protocol**: RESTful JSON over HTTP with CORS enabled for `http://localhost:3000`.

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js v18+ and npm
- Python 3.9+ and pip

### 1. Backend Setup

```bash
cd backend

# Install Python dependencies
pip3 install -r requirements.txt

# Seed the database with 5 realistic meetings
python3 seed.py

# Start the FastAPI backend server on port 8000
uvicorn main:app --reload --port 8000
```

The backend server will run at: `http://localhost:8000`
API docs available at: `http://localhost:8000/docs`

### 2. Frontend Setup

In a new terminal window:

```bash
cd frontend

# Install Node dependencies
npm install

# Start Next.js development server
npm run dev
```

Open `http://localhost:3000` in your web browser.

---

## 🗄 Database Schema Design

SQLite database stored at `backend/db.sqlite3`.

- **`meetings`**:
  - `id` (INTEGER, Primary Key)
  - `title` (VARCHAR)
  - `date` (VARCHAR)
  - `duration_seconds` (INTEGER)
  - `created_at` (DATETIME)

- **`participants`**:
  - `id` (INTEGER, Primary Key)
  - `name` (VARCHAR, Unique)

- **`meeting_participants`**:
  - `meeting_id` (INTEGER, FK -> meetings.id)
  - `participant_id` (INTEGER, FK -> participants.id)

- **`speakers`**:
  - `id` (INTEGER, Primary Key)
  - `meeting_id` (INTEGER, FK -> meetings.id)
  - `name` (VARCHAR)
  - `color_hex` (VARCHAR)

- **`transcript_segments`**:
  - `id` (INTEGER, Primary Key)
  - `meeting_id` (INTEGER, FK -> meetings.id)
  - `speaker_id` (INTEGER, FK -> speakers.id)
  - `start_ms` (INTEGER)
  - `end_ms` (INTEGER)
  - `text` (TEXT)
  - `sequence` (INTEGER)

- **`summaries`**:
  - `id` (INTEGER, Primary Key)
  - `meeting_id` (INTEGER, FK -> meetings.id, Unique)
  - `overview_text` (TEXT)
  - `bullet_points` (JSON Array of strings)
  - `custom_notes` (TEXT)

- **`topics`**:
  - `id` (INTEGER, Primary Key)
  - `meeting_id` (INTEGER, FK -> meetings.id)
  - `title` (VARCHAR)
  - `start_ms` (INTEGER)

- **`action_items`**:
  - `id` (INTEGER, Primary Key)
  - `meeting_id` (INTEGER, FK -> meetings.id)
  - `text` (TEXT)
  - `assignee_name` (VARCHAR)
  - `timestamp_ms` (INTEGER)
  - `is_complete` (BOOLEAN)

---

## 📡 Backend REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/meetings?q=&sort=recent` | Search & list meetings |
| `POST` | `/api/meetings` | Create meeting & parse transcript |
| `GET` | `/api/meetings/{id}` | Get full nested meeting payload |
| `PUT` | `/api/meetings/{id}` | Update title or custom notes |
| `DELETE` | `/api/meetings/{id}` | Delete meeting & sub-resources |
| `GET` | `/api/meetings/{id}/transcript/search?q=` | Search transcript segments |
| `POST` | `/api/action-items` | Add new action item |
| `PUT` | `/api/action-items/{id}` | Toggle complete status or update |
| `DELETE` | `/api/action-items/{id}` | Delete action item |

---

## 📌 Key Assumptions

1. **Audio File Placeholder**: Audio playback uses sample streams with interactive HTML5 audio seeking and real-time timestamp calculation.
2. **Mocked AI Generation**: Creating a new meeting auto-parses speaker tags (e.g. `Speaker Name: Text`), computes timestamps, generates outline topics, executive summary, and initial action items.
3. **Authentication**: Assumes a default logged-in user profile.
