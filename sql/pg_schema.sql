-- 1) Field discriminator (keeps values constrained and consistent)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'validation_field') THEN
    CREATE TYPE validation_field AS ENUM ('email', 'password', 'phone');
  END IF;
END $$;

-- 2) Table
CREATE TABLE IF NOT EXISTS validation_rules (
  id            BIGSERIAL PRIMARY KEY,
  rule_name     TEXT NOT NULL UNIQUE,                 -- e.g., "email_required"
  field_name    validation_field NOT NULL,            -- email|password|phone
  regex_pattern TEXT NULL,                            -- nullable for non-regex rules
  error_code    TEXT NOT NULL,                        -- required codes listed below
  error_message TEXT NOT NULL,                        -- user-facing message
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,

  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),

  -- Basic guardrails (optional but practical)
  CONSTRAINT rule_name_len_chk CHECK (char_length(rule_name) BETWEEN 3 AND 128),
  CONSTRAINT error_code_len_chk CHECK (char_length(error_code) BETWEEN 3 AND 64),
  CONSTRAINT regex_not_blank_chk CHECK (regex_pattern IS NULL OR btrim(regex_pattern) <> '')
);

-- 3) updated_at trigger
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_validation_rules_set_updated_at ON validation_rules;
CREATE TRIGGER trg_validation_rules_set_updated_at
BEFORE UPDATE ON validation_rules
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

-- 4) Indexing (production-ready)
-- Fast lookup for active rules per field
CREATE INDEX IF NOT EXISTS idx_validation_rules_field_active
  ON validation_rules (field_name, is_active);

-- Common for admin/UI/API filtering by active only
CREATE INDEX IF NOT EXISTS idx_validation_rules_active_true
  ON validation_rules (field_name, rule_name)
  WHERE is_active = TRUE;

-- Optional: if you frequently aggregate/report by error_code
CREATE INDEX IF NOT EXISTS idx_validation_rules_error_code
  ON validation_rules (error_code);
