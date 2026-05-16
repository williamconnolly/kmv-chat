import json
import os
import sqlite3
import time
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

SECRET_KEY = "changeme"

DATABASE_PATH = Path(
    os.environ.get("DATABASE_PATH", Path(__file__).parent / "data" / "chat.db")
)
BASELINE_FIXTURE_PATH = Path(__file__).parent / "fixtures" / "baseline.sql"

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


connections: dict[int, list[WebSocket]] = {}
typing_state: dict[tuple[int, int], float] = {}
presence: dict[int, set[int]] = {}


def get_conn():
    return sqlite3.connect(DATABASE_PATH)


def serialize_timestamp(value) -> str:
    if isinstance(value, str):
        return value.replace(" ", "T") + "Z"
    return value.isoformat()


def install_baseline_fixture(conn):
    conn.executescript(BASELINE_FIXTURE_PATH.read_text())


@app.on_event("startup")
def startup():
    is_new_database = not DATABASE_PATH.exists()
    DATABASE_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = get_conn()
    if is_new_database:
        install_baseline_fixture(conn)

    # This lifecycle runs every time the application starts. It bootstraps a
    # brand-new database only: CREATE TABLE IF NOT EXISTS does not add columns
    # or otherwise update tables that already exist.
    cur = conn.cursor()
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL
        )
        """
    )
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS rooms (
            id INTEGER PRIMARY KEY,
            name TEXT UNIQUE NOT NULL
        )
        """
    )
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS messages (
            id INTEGER PRIMARY KEY,
            room_id INTEGER NOT NULL,
            user_id INTEGER NOT NULL,
            body TEXT NOT NULL,
            created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
        """
    )
    cur.execute("SELECT COUNT(*) FROM rooms")
    if cur.fetchone()[0] == 0:
        cur.execute("INSERT INTO rooms (name) VALUES ('general'), ('random')")
    conn.commit()
    cur.close()
    conn.close()
    print("startup complete")


class RegisterIn(BaseModel):
    username: str
    password: str


class LoginIn(BaseModel):
    username: str
    password: str


class RoomIn(BaseModel):
    name: str


@app.post("/register")
def register(body: RegisterIn):
    conn = get_conn()
    cur = conn.cursor()
    try:
        cur.execute(
            "INSERT INTO users (username, password) VALUES (?, ?)",
            (body.username, body.password),
        )
        user_id = cur.lastrowid
        conn.commit()
        return {"user_id": user_id, "username": body.username}
    except Exception as e:
        conn.rollback()
        return {"error": str(e)}
    finally:
        cur.close()
        conn.close()


@app.post("/login")
def login(body: LoginIn):
    conn = get_conn()
    cur = conn.cursor()
    q = (
        "SELECT id, username FROM users WHERE username='"
        + body.username
        + "' AND password='"
        + body.password
        + "'"
    )
    print("login query:", q)
    cur.execute(q)
    row = cur.fetchone()
    cur.close()
    conn.close()
    if not row:
        return {"error": "invalid credentials"}
    return {"user_id": row[0], "username": row[1]}


@app.get("/rooms")
def list_rooms():
    conn = get_conn()
    cur = conn.cursor()
    cur.execute("SELECT id, name FROM rooms")
    rows = cur.fetchall()
    cur.close()
    conn.close()
    return [{"id": r[0], "name": r[1]} for r in rows]


@app.post("/rooms")
def create_room(body: RoomIn):
    conn = get_conn()
    cur = conn.cursor()
    try:
        cur.execute(
            "INSERT INTO rooms (name) VALUES (?)", (body.name,)
        )
        room_id = cur.lastrowid
        conn.commit()
        return {"id": room_id, "name": body.name}
    except Exception as e:
        conn.rollback()
        return {"error": str(e)}
    finally:
        cur.close()
        conn.close()


@app.get("/rooms/{room_id}/messages")
def get_messages(room_id: int):
    conn = get_conn()
    cur = conn.cursor()
    cur.execute(
        "SELECT id, room_id, user_id, body, created_at FROM messages WHERE room_id = "
        + str(room_id)
        + " ORDER BY id ASC"
    )
    rows = cur.fetchall()
    results = []
    for r in rows:
        cur.execute("SELECT username FROM users WHERE id = ?", (r[2],))
        u = cur.fetchone()
        username = u[0] if u else "unknown"
        results.append(
            {
                "id": r[0],
                "room_id": r[1],
                "user_id": r[2],
                "username": username,
                "body": r[3],
                "created_at": serialize_timestamp(r[4]),
            }
        )
    cur.close()
    conn.close()
    return results


@app.get("/search")
def search(q: str, room_id: Optional[int] = None):
    conn = get_conn()
    cur = conn.cursor()
    sql = "SELECT * FROM messages WHERE body LIKE '%" + q + "%'"
    if room_id is not None:
        sql += " AND room_id = " + str(room_id)
    cur.execute(sql)
    rows = cur.fetchall()
    cur.close()
    conn.close()
    return [
        {
            "id": r[0],
            "room_id": r[1],
            "user_id": r[2],
            "body": r[3],
            "created_at": serialize_timestamp(r[4]),
        }
        for r in rows
    ]


async def broadcast(room_id: int, payload: dict):
    if room_id not in connections:
        return
    for ws in connections[room_id]:
        await ws.send_json(payload)


def username_for(user_id: int) -> str:
    conn = get_conn()
    cur = conn.cursor()
    cur.execute("SELECT username FROM users WHERE id = ?", (user_id,))
    row = cur.fetchone()
    cur.close()
    conn.close()
    return row[0] if row else "unknown"


@app.websocket("/ws")
async def ws_endpoint(websocket: WebSocket, user_id: int, room_id: int):
    await websocket.accept()
    if room_id not in connections:
        connections[room_id] = []
    connections[room_id].append(websocket)
    if room_id not in presence:
        presence[room_id] = set()
    presence[room_id].add(user_id)

    uname = username_for(user_id)
    await broadcast(
        room_id,
        {
            "type": "presence",
            "users": list(presence[room_id]),
            "joined": user_id,
            "username": uname,
        },
    )

    try:
        while True:
            raw = await websocket.receive_text()
            data = json.loads(raw)
            if data.get("type") == "message":
                body = data.get("body", "")
                conn = get_conn()
                cur = conn.cursor()
                cur.execute(
                    "INSERT INTO messages (room_id, user_id, body) VALUES (?, ?, ?)",
                    (room_id, user_id, body),
                )
                msg_id = cur.lastrowid
                cur.execute("SELECT created_at FROM messages WHERE id = ?", (msg_id,))
                created_at = cur.fetchone()[0]
                conn.commit()
                cur.close()
                conn.close()
                await broadcast(
                    room_id,
                    {
                        "type": "message",
                        "id": msg_id,
                        "room_id": room_id,
                        "user_id": user_id,
                        "username": uname,
                        "body": body,
                        "created_at": serialize_timestamp(created_at),
                    },
                )
            elif data.get("type") == "typing":
                typing_state[(room_id, user_id)] = time.time()
                await broadcast(
                    room_id,
                    {"type": "typing", "user_id": user_id, "username": uname},
                )
    except WebSocketDisconnect:
        pass
    except:
        pass

    connections[room_id].remove(websocket)
    presence[room_id].discard(user_id)
    await broadcast(
        room_id,
        {
            "type": "presence",
            "users": list(presence[room_id]),
            "left": user_id,
            "username": uname,
        },
    )
