-- CIV-4222: the app that made each call (MCP initialize clientInfo name and version) and the server version that answered.
-- Missing on calls logged before it.
ALTER TABLE calls ADD COLUMN client_name TEXT;
ALTER TABLE calls ADD COLUMN client_version TEXT;
ALTER TABLE calls ADD COLUMN server_version TEXT;
-- CIV-4222 (Ryan, 2026-12-05, picked 1: an "internal" tickbox stored with each link): an internal link's calls are ours and
-- are never deleted; every other link's calls are deleted 12 months after each call. The one internal link today is the
-- MCP checks' own ("MCP check").
ALTER TABLE testers ADD COLUMN internal INTEGER NOT NULL DEFAULT 0;
UPDATE testers SET internal = 1 WHERE name = 'MCP check';
