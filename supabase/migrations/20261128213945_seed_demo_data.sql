/*
# Seed demo teacher account, demo quiz and demo room

1. Plain-English summary
Creates a ready-to-use demo environment so anyone can test the whole app
without building a quiz from scratch:
- A demo teacher account (docente@demo.com / demo1234) created directly in
  Supabase auth, with a fixed UUID so the seeded data always points to it.
- A 10-question general-knowledge quiz owned by that teacher.
- A live demo room with the fixed join code DEMO24, open in lobby status, with
  three fake players already inside so the host lobby looks alive.

2. New data
- auth.users row: demo teacher, email confirmed, bcrypt password.
- auth.identities row: email provider identity (unique on provider_id+provider,
  which is the conflict target used here).
- `quizzes`: 'Demo: Conocimientos Generales' (fixed UUID).
- `questions`: 10 questions with 4 options each, a marked correct answer and a
  20s time limit.
- `rooms`: code 'DEMO24', status 'lobby', linked to the demo quiz.
- `players`: three demo players in that room.

3. Security
- No policy changes. The demo user is a normal authenticated user; its quizzes
  are owner-scoped exactly like real users' quizzes.
- The password is a public demo credential, intentionally shared.

4. Important notes
- Idempotent: everything is keyed by fixed UUIDs / stable codes and uses ON
  CONFLICT DO NOTHING, so re-running never duplicates rows.
- The identities insert guards on provider_id+provider, matching the unique
  index that actually exists in auth.identities.
*/

DO $$
DECLARE
  demo_user_id uuid := '11111111-1111-1111-1111-111111111111';
  demo_quiz_id uuid := '22222222-2222-2222-2222-222222222222';
  demo_room_id uuid;
  identity_count integer;
BEGIN
  -- 1. Demo teacher account
  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change_token_new, email_change,
    email_change_confirm_status
  ) VALUES (
    '00000000-0000-0000-0000-000000000000', demo_user_id, 'authenticated', 'authenticated',
    'docente@demo.com', crypt('demo1234', gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, now(), now(),
    '', '', '', '', 0
  ) ON CONFLICT (id) DO NOTHING;

  SELECT count(*) INTO identity_count FROM auth.identities
  WHERE provider_id = 'email' AND provider = 'email' AND user_id = demo_user_id;
  IF identity_count = 0 THEN
    INSERT INTO auth.identities (id, user_id, provider_id, provider, identity_data, last_sign_in_at, created_at, updated_at)
    VALUES (
      demo_user_id, demo_user_id, 'email', 'email',
      jsonb_build_object('sub', demo_user_id::text, 'email', 'docente@demo.com',
        'email_verified', true, 'phone_verified', false),
      now(), now(), now()
    );
  END IF;

  -- 2. Demo quiz with 10 questions
  INSERT INTO quizzes (id, host_id, title, description)
  VALUES (demo_quiz_id, demo_user_id, 'Demo: Conocimientos Generales',
    'Cuestionario de prueba con 10 preguntas listas para jugar.')
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO questions (id, quiz_id, position, prompt, options, correct_index, time_limit_seconds)
  VALUES
    ('22222222-0000-0000-0000-000000000001', demo_quiz_id, 1, '¿Cuál es el planeta más grande del sistema solar?',
      '["Saturno","Júpiter","Neptuno","Tierra"]'::jsonb, 1, 20),
    ('22222222-0000-0000-0000-000000000002', demo_quiz_id, 2, '¿Quién pintó "La noche estrellada"?',
      '["Claude Monet","Pablo Picasso","Vincent van Gogh","Salvador Dalí"]'::jsonb, 2, 20),
    ('22222222-0000-0000-0000-000000000003', demo_quiz_id, 3, '¿Cuánto es 7 × 8?',
      '["54","56","58","64"]'::jsonb, 1, 20),
    ('22222222-0000-0000-0000-000000000004', demo_quiz_id, 4, '¿Cuál es el río más largo del mundo?',
      '["Nilo","Amazonas","Yangtsé","Misisipi"]'::jsonb, 1, 20),
    ('22222222-0000-0000-0000-000000000005', demo_quiz_id, 5, '¿En qué año llegó el ser humano a la Luna?',
      '["1965","1969","1972","1958"]'::jsonb, 1, 20),
    ('22222222-0000-0000-0000-000000000006', demo_quiz_id, 6, '¿Cuál es la capital de Australia?',
      '["Sídney","Melbourne","Canberra","Brisbane"]'::jsonb, 2, 20),
    ('22222222-0000-0000-0000-000000000007', demo_quiz_id, 7, '¿Qué gas respiran principalmente las plantas para la fotosíntesis?',
      '["Oxígeno","Nitrógeno","Dióxido de carbono","Hidrógeno"]'::jsonb, 2, 20),
    ('22222222-0000-0000-0000-000000000008', demo_quiz_id, 8, '¿Cuántos lados tiene un hexágono?',
      '["5","6","7","8"]'::jsonb, 1, 20),
    ('22222222-0000-0000-0000-000000000009', demo_quiz_id, 9, '¿Cuál es el océano más grande?',
      '["Atlántico","Índico","Pacífico","Ártico"]'::jsonb, 2, 20),
    ('22222222-0000-0000-0000-000000000010', demo_quiz_id, 10, '¿Quién escribió "Don Quijote de la Mancha"?',
      '["Lope de Vega","Miguel de Cervantes","Federico García Lorca","Jorge Luis Borges"]'::jsonb, 1, 20)
  ON CONFLICT (id) DO NOTHING;

  -- 3. Demo room with fixed join code, open in lobby
  INSERT INTO rooms (id, quiz_id, code, status)
  VALUES ('33333333-3333-3333-3333-333333333333', demo_quiz_id, 'DEMO24', 'lobby')
  ON CONFLICT (code) DO NOTHING;

  SELECT id INTO demo_room_id FROM rooms WHERE code = 'DEMO24';

  -- 4. Fake players already waiting in the lobby
  INSERT INTO players (id, room_id, nickname, score)
  VALUES
    ('44444444-0000-0000-0000-000000000001', demo_room_id, 'LunaVeloz', 0),
    ('44444444-0000-0000-0000-000000000002', demo_room_id, 'TigreQuiz', 0),
    ('44444444-0000-0000-0000-000000000003', demo_room_id, 'CometaAzul', 0)
  ON CONFLICT (room_id, nickname) DO NOTHING;
END $$;