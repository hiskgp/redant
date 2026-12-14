-- Track the one-time WhatsApp Business App Coexistence sync requests.
-- Meta only permits each contacts/history sync to be initiated once within
-- the 24-hour onboarding window, so the request state must survive retries.
CREATE TABLE IF NOT EXISTS whatsapp_coexistence_sync (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  account_id UUID NOT NULL,
  phone_number_id TEXT NOT NULL UNIQUE,
  waba_id TEXT NOT NULL,
  contacts_sync_status TEXT NOT NULL DEFAULT 'not_requested'
    CHECK (contacts_sync_status IN ('not_requested', 'requested', 'complete', 'failed', 'skipped')),
  history_sync_status TEXT NOT NULL DEFAULT 'not_requested'
    CHECK (history_sync_status IN ('not_requested', 'requested', 'complete', 'failed', 'declined', 'skipped')),
  contacts_request_id TEXT,
  history_request_id TEXT,
  history_progress INTEGER NOT NULL DEFAULT 0 CHECK (history_progress BETWEEN 0 AND 100),
  last_error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_whatsapp_coexistence_sync_account
  ON whatsapp_coexistence_sync(account_id);

ALTER TABLE whatsapp_coexistence_sync ENABLE ROW LEVEL SECURITY;
