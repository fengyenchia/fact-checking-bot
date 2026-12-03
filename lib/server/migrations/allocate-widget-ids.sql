BEGIN;

CREATE SEQUENCE IF NOT EXISTS widget_session_id_seq AS integer MINVALUE 10000 MAXVALUE 99999 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS widget_submission_id_seq AS integer MINVALUE 10000 MAXVALUE 99999 NO CYCLE;

CREATE TABLE IF NOT EXISTS widget_id_allocations (
    kind text NOT NULL CHECK (kind IN ('session', 'submission')),
    request_key text NOT NULL,
    id text NOT NULL CHECK (id ~ '^[1-9][0-9]{4}$'),
    PRIMARY KEY (kind, request_key),
    UNIQUE (kind, id)
);

COMMIT;
