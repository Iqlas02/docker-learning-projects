import os
import time

import psycopg
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

app = FastAPI(title="Docker Two-Tier Task Manager")

DB_HOST = os.getenv("DB_HOST", "database")
DB_NAME = os.getenv("POSTGRES_DB", "taskdb")
DB_USER = os.getenv("POSTGRES_USER", "taskuser")
DB_PASSWORD = os.getenv("POSTGRES_PASSWORD", "taskpass")


def get_connection():
    return psycopg.connect(
        host=DB_HOST,
        dbname=DB_NAME,
        user=DB_USER,
        password=DB_PASSWORD,
        connect_timeout=3,
    )


@app.on_event("startup")
def create_table():
    for attempt in range(10):
        try:
            with get_connection() as conn:
                with conn.cursor() as cur:
                    cur.execute("""
                        CREATE TABLE IF NOT EXISTS tasks (
                            id SERIAL PRIMARY KEY,
                            title VARCHAR(255) NOT NULL
                        )
                    """)
            print("Database connected and tasks table ready")
            return
        except psycopg.OperationalError:
            print(f"Database not ready. Retry {attempt + 1}/10")
            time.sleep(3)

    raise RuntimeError("Could not connect to PostgreSQL")


class TaskCreate(BaseModel):
    title: str


@app.get("/")
def home():
    return {"message": "Task Manager API is running"}


@app.get("/tasks")
def get_tasks():
    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT id, title FROM tasks ORDER BY id")
            rows = cur.fetchall()

    return [{"id": row[0], "title": row[1]} for row in rows]


@app.post("/tasks")
def create_task(task: TaskCreate):
    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(
                "INSERT INTO tasks (title) VALUES (%s) RETURNING id",
                (task.title,),
            )
            task_id = cur.fetchone()[0]

    return {"id": task_id, "title": task.title}


@app.delete("/tasks/{task_id}")
def delete_task(task_id: int):
    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(
                "DELETE FROM tasks WHERE id = %s RETURNING id",
                (task_id,),
            )
            deleted = cur.fetchone()

    if deleted is None:
        raise HTTPException(status_code=404, detail="Task not found")

    return {"message": "Task deleted", "id": task_id}
