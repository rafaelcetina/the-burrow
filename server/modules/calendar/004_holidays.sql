-- Mexican (and other) auto holidays may be hidden like Christmas/birthdays.
-- SQLite cannot ALTER a CHECK constraint, so rebuild the hide table.
CREATE TABLE calendar_countdown_hidden_new (
  kind        TEXT NOT NULL CHECK (kind IN ('birthday', 'christmas', 'holiday')),
  person_id   TEXT REFERENCES users(id) ON DELETE CASCADE,
  holiday_key TEXT CHECK (holiday_key IS NULL OR (length(trim(holiday_key)) BETWEEN 1 AND 40 AND holiday_key = trim(holiday_key))),
  day         TEXT NOT NULL CHECK (day GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
  hidden_by   TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  CHECK (
    (kind = 'birthday' AND person_id IS NOT NULL AND holiday_key IS NULL)
    OR (kind = 'christmas' AND person_id IS NULL AND holiday_key IS NULL)
    OR (kind = 'holiday' AND person_id IS NULL AND holiday_key IS NOT NULL)
  )
);

INSERT INTO calendar_countdown_hidden_new (kind, person_id, holiday_key, day, hidden_by)
SELECT kind, person_id, NULL, day, hidden_by FROM calendar_countdown_hidden;

DROP TABLE calendar_countdown_hidden;
ALTER TABLE calendar_countdown_hidden_new RENAME TO calendar_countdown_hidden;

CREATE UNIQUE INDEX calendar_countdown_hidden_one
  ON calendar_countdown_hidden (kind, COALESCE(person_id, ''), COALESCE(holiday_key, ''), day);
