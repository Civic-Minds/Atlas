-- CIV-4222: the app that made each call (MCP initialize clientInfo name and version) and the server version that answered.
-- Missing on calls logged before it.
ALTER TABLE calls ADD COLUMN client_name TEXT;
ALTER TABLE calls ADD COLUMN client_version TEXT;
ALTER TABLE calls ADD COLUMN server_version TEXT;
