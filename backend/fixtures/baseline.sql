-- This is a released local-database baseline, not a migration.
-- It is installed only when backend/data/chat.db does not exist.
-- Updating CREATE TABLE statements in main.py will not change a database that
-- was created from this fixture.

BEGIN;

CREATE TABLE users (
    id INTEGER PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL
);

CREATE TABLE rooms (
    id INTEGER PRIMARY KEY,
    name TEXT UNIQUE NOT NULL
);

CREATE TABLE messages (
    id INTEGER PRIMARY KEY,
    room_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    body TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO users (id, username, password) VALUES
    (1, 'user', 'password'),
    (2, 'bob', 'password');

INSERT INTO rooms (id, name) VALUES
    (1, 'general'),
    (2, 'random');

INSERT INTO messages (id, room_id, user_id, body, created_at) VALUES
    (1, 1, 1, 'Welcome to KMVChat. This message is part of the demo data.', '2025-01-15 09:00:00'),
    (2, 1, 2, 'Try making a change, then refresh the page to see persisted data.', '2025-01-15 09:01:00'),
    (3, 2, 1, 'The random room is ready too.', '2025-01-15 09:02:00');

COMMIT;
