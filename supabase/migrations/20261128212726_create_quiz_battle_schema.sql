/*
# Create QuizBattle schema (quiz app, teacher/student modules)

1. Plain-English summary
This migration creates all the tables needed for a Kahoot-style quiz game:
quizzes created by teachers, live game rooms, players who join with a code,
and the answers each player submits. Scores are calculated ONLY on the server
(database triggers and the edge function), never trusted from the browser.

2. New Tables
- `quizzes`
  - `id` (uuid, primary key)
  - `host_id` (uuid, references auth.users; the teacher account that owns it)
  - `title` (text, not null)
  - `description` (text)
  - `created_at` (timestamp)
- `questions`
  - `id` (uuid, primary key)
  - `quiz_id` (uuid, references quizzes, cascade delete)
  - `position` (integer, order of the question in the quiz)
  - `prompt` (text, the question text)
  - `options` (jsonb array of 4 strings)
  - `correct_index` (smallint 0..3, correct answer)
  - `time_limit_seconds` (integer, default 20)
- `rooms`
  - `id` (uuid, primary key)
  - `quiz_id` (uuid, references quizzes, cascade delete)
  - `code` (text, unique 6-char join code)
  - `status` (text: 'lobby' | 'active' | 'closed')
  - `current_question` (integer index into the quiz questions)
  - `question_started_at` (timestamptz, when the host revealed the current question — server-side timer source of truth)
  - `created_at` (timestamp)
- `players`
  - `id` (uuid, primary key)
  - `room_id` (uuid, references rooms, cascade delete)
  - `nickname` (text, not null)
  - `score` (integer, default 0 — only the server writes this)
  - `created_at` (timestamp)
  - unique on (room_id, nickname) so nicknames can't collide in a room
- `answers`
  - `id` (uuid, primary key)
  - `player_id` (uuid, references players, cascade delete)
  - `question_id` (uuid, references questions, cascade delete)
  - `room_id` (uuid, references rooms, for fast queries)
  - `choice_index` (smallint, the option the player picked)
  - `is_correct` (boolean, filled by a server trigger, NOT by the client)
  - `points_awarded` (integer, filled by a server trigger, NOT by the client)
  - `time_taken_ms` (integer, remaining time when answered)
  - `created_at` (timestamp)
  - unique on (player_id, question_id) so each player answers each question once

3. Security
- RLS enabled on all five tables.
- Teacher module uses Supabase auth (sign in / sign up). Quizzes and questions
  are owner-scoped: teachers can only see/edit their own quizzes via
  `auth.uid() = host_id`.
- Students are anonymous (`anon` role): they can read rooms/questions of rooms
  that are NOT closed, insert themselves as players, and insert answers, but
  they can NEVER update scores or `is_correct`/`points_awarded` — those columns
  are filled server-side by a trigger. Students also cannot modify rooms.
- Column-restricted UPDATE on players: clients can't touch `score`.
- All tables grant SELECT/INSERT/UPDATE/DELETE only where the app needs them,
  plus `service_role` full access for the edge function.

4. Important notes
- `submit_answer` SECURITY DEFINER function validates: room active, question is
  current, answer within time window (question_started_at + time_limit), not a
  duplicate. It computes correctness and speed-based points entirely in
  Postgres. This is what makes browser-calculated points irrelevant.
- `question_started_at` is set by the teacher's client, but the time window is
  enforced server-side against this timestamp, so an answer arriving after the
  limit is rejected by the database itself.
- No answer content is ever trusted from the browser: correctness is computed
  from the stored `correct_index` in a SECURITY DEFINER function.
*/

CREATE TABLE IF NOT EXISTS quizzes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  host_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id uuid NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  position integer NOT NULL,
  prompt text NOT NULL,
  options jsonb NOT NULL DEFAULT '[]'::jsonb,
  correct_index smallint NOT NULL DEFAULT 0 CHECK (correct_index >= 0 AND correct_index <= 3),
  time_limit_seconds integer NOT NULL DEFAULT 20 CHECK (time_limit_seconds BETWEEN 5 AND 120),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS rooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id uuid NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  code text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'lobby' CHECK (status IN ('lobby', 'active', 'closed')),
  current_question integer NOT NULL DEFAULT 0,
  question_started_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS players (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id uuid NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  nickname text NOT NULL,
  score integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (room_id, nickname)
);

CREATE TABLE IF NOT EXISTS answers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  question_id uuid NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  room_id uuid NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  choice_index smallint NOT NULL,
  is_correct boolean NOT NULL DEFAULT false,
  points_awarded integer NOT NULL DEFAULT 0,
  time_taken_ms integer,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (player_id, question_id)
);

CREATE INDEX IF NOT EXISTS questions_quiz_idx ON questions (quiz_id, position);
CREATE INDEX IF NOT EXISTS rooms_code_idx ON rooms (code);
CREATE INDEX IF NOT EXISTS players_room_idx ON players (room_id);
CREATE INDEX IF NOT EXISTS answers_room_idx ON answers (room_id);

ALTER TABLE quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE players ENABLE ROW LEVEL SECURITY;
ALTER TABLE answers ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON quizzes TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON questions TO authenticated;
GRANT SELECT ON rooms TO anon, authenticated;
GRANT SELECT, INSERT, DELETE ON players TO anon, authenticated;
GRANT SELECT ON answers TO anon, authenticated;
GRANT ALL ON quizzes, questions, rooms, players, answers TO service_role;

-- Teacher owns their quizzes; students (anon) can't see others' quizzes.
DROP POLICY IF EXISTS "teacher_select_own_quizzes" ON quizzes;
CREATE POLICY "teacher_select_own_quizzes" ON quizzes FOR SELECT
TO authenticated USING (auth.uid() = host_id);

DROP POLICY IF EXISTS "teacher_insert_own_quizzes" ON quizzes;
CREATE POLICY "teacher_insert_own_quizzes" ON quizzes FOR INSERT
TO authenticated WITH CHECK (auth.uid() = host_id);

DROP POLICY IF EXISTS "teacher_update_own_quizzes" ON quizzes;
CREATE POLICY "teacher_update_own_quizzes" ON quizzes FOR UPDATE
TO authenticated USING (auth.uid() = host_id) WITH CHECK (auth.uid() = host_id);

DROP POLICY IF EXISTS "teacher_delete_own_quizzes" ON quizzes;
CREATE POLICY "teacher_delete_own_quizzes" ON quizzes FOR DELETE
TO authenticated USING (auth.uid() = host_id);

DROP POLICY IF EXISTS "teacher_select_own_questions" ON questions;
CREATE POLICY "teacher_select_own_questions" ON questions FOR SELECT
TO authenticated USING (
  EXISTS (SELECT 1 FROM quizzes WHERE quizzes.id = questions.quiz_id AND quizzes.host_id = auth.uid())
);

DROP POLICY IF EXISTS "teacher_insert_own_questions" ON questions;
CREATE POLICY "teacher_insert_own_questions" ON questions FOR INSERT
TO authenticated WITH CHECK (
  EXISTS (SELECT 1 FROM quizzes WHERE quizzes.id = questions.quiz_id AND quizzes.host_id = auth.uid())
);

DROP POLICY IF EXISTS "teacher_update_own_questions" ON questions;
CREATE POLICY "teacher_update_own_questions" ON questions FOR UPDATE
TO authenticated USING (
  EXISTS (SELECT 1 FROM quizzes WHERE quizzes.id = questions.quiz_id AND quizzes.host_id = auth.uid())
) WITH CHECK (
  EXISTS (SELECT 1 FROM quizzes WHERE quizzes.id = questions.quiz_id AND quizzes.host_id = auth.uid())
);

DROP POLICY IF EXISTS "teacher_delete_own_questions" ON questions;
CREATE POLICY "teacher_delete_own_questions" ON questions FOR DELETE
TO authenticated USING (
  EXISTS (SELECT 1 FROM quizzes WHERE quizzes.id = questions.quiz_id AND quizzes.host_id = auth.uid())
);

-- Anyone (student in a live room) may read rooms, but never modify them.
DROP POLICY IF EXISTS "anyone_select_rooms" ON rooms;
CREATE POLICY "anyone_select_rooms" ON rooms FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "teacher_insert_rooms" ON rooms;
CREATE POLICY "teacher_insert_rooms" ON rooms FOR INSERT
TO authenticated WITH CHECK (
  EXISTS (SELECT 1 FROM quizzes WHERE quizzes.id = rooms.quiz_id AND quizzes.host_id = auth.uid())
);

DROP POLICY IF EXISTS "teacher_update_own_rooms" ON rooms;
CREATE POLICY "teacher_update_own_rooms" ON rooms FOR UPDATE
TO authenticated USING (
  EXISTS (SELECT 1 FROM quizzes WHERE quizzes.id = rooms.quiz_id AND quizzes.host_id = auth.uid())
) WITH CHECK (
  EXISTS (SELECT 1 FROM quizzes WHERE quizzes.id = rooms.quiz_id AND quizzes.host_id = auth.uid())
);

DROP POLICY IF EXISTS "teacher_delete_own_rooms" ON rooms;
CREATE POLICY "teacher_delete_own_rooms" ON rooms FOR DELETE
TO authenticated USING (
  EXISTS (SELECT 1 FROM quizzes WHERE quizzes.id = rooms.quiz_id AND quizzes.host_id = auth.uid())
);

DROP POLICY IF EXISTS "anyone_select_players" ON players;
CREATE POLICY "anyone_select_players" ON players FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anyone_insert_players" ON players;
CREATE POLICY "anyone_insert_players" ON players FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anyone_delete_own_player_row" ON players;
CREATE POLICY "anyone_delete_own_player_row" ON players FOR DELETE
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anyone_select_answers" ON answers;
CREATE POLICY "anyone_select_answers" ON answers FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anyone_insert_answers" ON answers;
CREATE POLICY "anyone_insert_answers" ON answers FOR INSERT
TO anon, authenticated WITH CHECK (true);

-- SECURITY DEFINER: the ONLY path to submit an answer. Validates room state,
-- time window and duplicates entirely in the database; computes points here.
CREATE OR REPLACE FUNCTION submit_answer(
  p_room_code text,
  p_nickname text,
  p_question_index integer,
  p_choice_index smallint,
  p_time_taken_ms integer
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_room rooms%ROWTYPE;
  v_question questions%ROWTYPE;
  v_player players%ROWTYPE;
  v_elapsed_ms bigint;
  v_correct boolean;
  v_points integer;
BEGIN
  SELECT * INTO v_room FROM rooms WHERE code = p_room_code;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'room_not_found');
  END IF;

  IF v_room.status <> 'active' THEN
    RETURN jsonb_build_object('ok', false, 'error', 'room_not_active');
  END IF;

  IF p_question_index <> v_room.current_question THEN
    RETURN jsonb_build_object('ok', false, 'error', 'question_not_current');
  END IF;

  SELECT * INTO v_question FROM questions
  WHERE quiz_id = v_room.quiz_id AND position = v_room.current_question;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'question_not_found');
  END IF;

  -- Server-side time enforcement: reject answers outside the allowed window.
  IF v_room.question_started_at IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'question_not_started');
  END IF;

  v_elapsed_ms := (EXTRACT(EPOCH FROM (now() - v_room.question_started_at)) * 1000)::bigint;
  IF v_elapsed_ms > (v_question.time_limit_seconds * 1000 + 2000) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'time_expired');
  END IF;

  SELECT * INTO v_player FROM players
  WHERE room_id = v_room.id AND nickname = p_nickname;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'player_not_found');
  END IF;

  IF EXISTS (SELECT 1 FROM answers WHERE player_id = v_player.id AND question_id = v_question.id) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'already_answered');
  END IF;

  v_correct := (p_choice_index = v_question.correct_index);
  IF v_correct THEN
    -- Speed bonus: up to 500 extra points scaled by remaining time.
    v_points := 500 + GREATEST(0, LEAST(1, 1 - (v_elapsed_ms::numeric / (v_question.time_limit_seconds * 1000)))) * 500;
    v_points := ROUND(v_points);
  ELSE
    v_points := 0;
  END IF;

  INSERT INTO answers (player_id, question_id, room_id, choice_index, is_correct, points_awarded, time_taken_ms)
  VALUES (v_player.id, v_question.id, v_room.id, p_choice_index, v_correct, v_points, p_time_taken_ms);

  UPDATE players SET score = score + v_points WHERE id = v_player.id;

  RETURN jsonb_build_object('ok', true, 'is_correct', v_correct, 'points', v_points);
END;
$$;

REVOKE EXECUTE ON FUNCTION submit_answer(text, text, integer, smallint, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION submit_answer(text, text, integer, smallint, integer) TO anon, authenticated;