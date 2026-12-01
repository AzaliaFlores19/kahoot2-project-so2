/*
# Add show_leaderboard flag to rooms

1. Purpose
Lets the teacher decide when to show the Top 5 leaderboard to the whole room,
Kahoot-style. The teacher presses "Mostrar podio" after revealing an answer;
students, who poll the room row, switch to a full-screen podium view while
the flag is true. Advancing to the next question resets it to false.

2. Modified tables
- `rooms`: new boolean column `show_leaderboard`, NOT NULL, default false.

3. Security
- No policy changes: students already have SELECT on rooms (read the flag),
  and the teacher already has UPDATE (toggles the flag).
- Column inherits the table's existing GRANTs.

4. Notes
- Idempotent: uses IF NOT EXISTS.
*/

ALTER TABLE rooms ADD COLUMN IF NOT EXISTS show_leaderboard boolean NOT NULL DEFAULT false;
