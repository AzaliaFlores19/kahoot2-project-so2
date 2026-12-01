/*
# Add get_room_question for students

1. Purpose
Students join as anonymous users, and the `questions` table is only readable
by the quiz's owning teacher (it contains `correct_index`). This migration adds
a SECURITY DEFINER function that lets anyone in an active room fetch ONLY the
safe fields of the current question (prompt, options, time limit) — never the
correct answer.

2. Security
- Function returns prompt/options/time_limit/position only; no correct_index.
- Only works while the room is in 'active' status.
- EXECUTE granted to anon and authenticated (students are anon); revoked from PUBLIC.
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

  SELECT * INTO v_question FROM questions
  WHERE quiz_id = v_room.quiz_id AND position = v_room.current_question;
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