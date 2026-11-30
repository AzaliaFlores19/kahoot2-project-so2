/*
# Fix question position indexing mismatch

1. Problem
The host uses `current_question` as a 0-based index into the questions array
(0, 1, 2...), but `get_room_question` and `submit_answer` look up questions by
`position = current_question`. The seeded questions use positions 1-10, so when
`current_question=0` the student gets `question_not_found`, and the student is
always one question behind the host.

2. Fix
- Change `get_room_question` to subtract 1 from `current_question` before
  looking up by position (so current_question=0 maps to position 1).
- Change `submit_answer` to do the same: `position = current_question + 1`.
  Wait — actually `submit_answer` already receives `p_question_index` which is
  `current_question` (0-based). It looks up `position = v_room.current_question`.
  With positions 1-10 and current_question 0-9, this also mismatches.

3. Solution
Make both functions use `position = current_question + 1` so 0-based
current_question maps to 1-based position consistently.
*/

CREATE OR REPLACE FUNCTION get_room_question(p_room_code text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_room rooms%ROWTYPE;
  v_question questions%ROWTYPE;
BEGIN
  SELECT * INTO v_room FROM rooms WHERE code = p_room_code;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'room_not_found');
  END IF;

  IF v_room.status <> 'active' THEN
    RETURN jsonb_build_object('ok', false, 'error', 'room_not_active');
  END IF;

  -- current_question is 0-based; positions are 1-based
  SELECT * INTO v_question FROM questions
  WHERE quiz_id = v_room.quiz_id AND position = v_room.current_question + 1;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'question_not_found');
  END IF;

  RETURN jsonb_build_object(
    'ok', true,
    'question_id', v_question.id,
    'position', v_question.position,
    'prompt', v_question.prompt,
    'options', v_question.options,
    'time_limit_seconds', v_question.time_limit_seconds
  );
END;
$$;

REVOKE EXECUTE ON FUNCTION get_room_question(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION get_room_question(text) TO anon, authenticated;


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

  -- p_question_index is 0-based (from client's current_question);
  -- compare against room's current_question (also 0-based)
  IF p_question_index <> v_room.current_question THEN
    RETURN jsonb_build_object('ok', false, 'error', 'question_not_current');
  END IF;

  -- Look up by position = current_question + 1 (1-based)
  SELECT * INTO v_question FROM questions
  WHERE quiz_id = v_room.quiz_id AND position = v_room.current_question + 1;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'question_not_found');
  END IF;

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