import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { env } from './env';

/*
 * The database of the website: one SQLite file, opened with the module that comes with Node (no
 * native package to build). It holds who has logged in, their sessions and what they have read.
 */

let db: DatabaseSync | undefined;

export function database(): DatabaseSync {
    if (db) return db;

    const file = resolve(env('DB_PATH') ?? 'data/dischord.db');
    mkdirSync(dirname(file), { recursive: true });

    db = new DatabaseSync(file);
    db.exec(`
        PRAGMA journal_mode = WAL;
        PRAGMA foreign_keys = ON;

        CREATE TABLE IF NOT EXISTS users (
            id          TEXT PRIMARY KEY,       -- the id of the account in Discord
            username    TEXT NOT NULL,
            global_name TEXT,
            avatar      TEXT,                   -- the hash of the avatar, if there is one
            created_at  INTEGER NOT NULL,
            last_login  INTEGER NOT NULL
        );

        -- Only the hash of the token is kept: a copy of the file does not give anyone a session.
        CREATE TABLE IF NOT EXISTS sessions (
            token_hash TEXT PRIMARY KEY,
            user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            expires_at INTEGER NOT NULL
        );
        CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id);

        -- How many times each page was opened, and who liked it (once each).
        CREATE TABLE IF NOT EXISTS page_views (
            path  TEXT PRIMARY KEY,
            views INTEGER NOT NULL DEFAULT 0
        );
        CREATE TABLE IF NOT EXISTS page_likes (
            user_id  TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            path     TEXT NOT NULL,
            liked_at INTEGER NOT NULL,
            PRIMARY KEY (user_id, path)
        );
        CREATE INDEX IF NOT EXISTS page_likes_path ON page_likes(path);

        -- The pages of the documentation each person has read.
        CREATE TABLE IF NOT EXISTS progress (
            user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            path    TEXT NOT NULL,
            read_at INTEGER NOT NULL,
            PRIMARY KEY (user_id, path)
        );
    `);
    return db;
}
