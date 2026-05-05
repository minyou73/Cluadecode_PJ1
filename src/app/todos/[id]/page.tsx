"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";

interface Todo {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function TodoDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [todo, setTodo] = useState<Todo | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchTodo();
  }, [id]);

  useEffect(() => {
    if (editing) inputRef.current?.focus();
  }, [editing]);

  async function fetchTodo() {
    try {
      const res = await fetch(`/api/todos/${id}`);
      if (res.status === 404) { setNotFound(true); return; }
      if (!res.ok) throw new Error();
      const data: Todo = await res.json();
      setTodo(data);
      setEditTitle(data.title);
    } catch {
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  }

  async function toggleCompleted() {
    if (!todo) return;
    const next = !todo.completed;
    setTodo({ ...todo, completed: next });
    try {
      const res = await fetch(`/api/todos/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: next }),
      });
      if (!res.ok) throw new Error();
      const updated: Todo = await res.json();
      setTodo(updated);
    } catch {
      setTodo({ ...todo, completed: todo.completed });
    }
  }

  async function saveTitle() {
    if (!todo || editTitle.trim() === todo.title) { setEditing(false); return; }
    if (!editTitle.trim()) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/todos/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: editTitle.trim() }),
      });
      if (!res.ok) throw new Error();
      const updated: Todo = await res.json();
      setTodo(updated);
      setEditing(false);
    } catch {
      setEditTitle(todo.title);
    } finally {
      setSaving(false);
    }
  }

  async function deleteTodo() {
    if (!confirm("이 항목을 삭제할까요?")) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/todos/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      router.push("/");
    } catch {
      setDeleting(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") saveTitle();
    if (e.key === "Escape") { setEditTitle(todo?.title ?? ""); setEditing(false); }
  }

  function formatDate(iso: string) {
    return new Date(iso).toLocaleString("ko-KR", {
      year: "numeric", month: "long", day: "numeric",
      hour: "2-digit", minute: "2-digit",
    });
  }

  // ── Loading ──────────────────────────────────────────────
  if (loading) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-indigo-50 to-blue-100 flex items-center justify-center">
        <p className="text-gray-400 text-sm">불러오는 중…</p>
      </main>
    );
  }

  // ── Not Found ────────────────────────────────────────────
  if (notFound || !todo) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-indigo-50 to-blue-100 flex items-center justify-center px-4">
        <div className="text-center">
          <p className="text-gray-500 text-lg font-medium mb-4">Todo를 찾을 수 없습니다.</p>
          <button
            onClick={() => router.push("/")}
            className="text-indigo-600 text-sm hover:underline"
          >
            ← 목록으로 돌아가기
          </button>
        </div>
      </main>
    );
  }

  // ── Detail ───────────────────────────────────────────────
  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-50 to-blue-100 flex items-start justify-center px-4 py-12">
      <div className="w-full max-w-lg">

        {/* Back */}
        <button
          onClick={() => router.push("/")}
          className="flex items-center gap-1 text-sm text-indigo-600 hover:text-indigo-800 mb-6 transition"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
            className="w-4 h-4">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          목록으로
        </button>

        <div className="bg-white rounded-2xl shadow-md overflow-hidden">
          {/* Status badge */}
          <div className={`px-6 py-3 text-xs font-semibold tracking-wide ${
            todo.completed ? "bg-indigo-500 text-white" : "bg-amber-100 text-amber-700"
          }`}>
            {todo.completed ? "✓ 완료" : "진행 중"}
          </div>

          <div className="px-6 py-6 space-y-6">
            {/* Title */}
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wider mb-2">제목</p>
              {editing ? (
                <div className="flex gap-2">
                  <input
                    ref={inputRef}
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    onKeyDown={handleKeyDown}
                    className="flex-1 rounded-lg border border-indigo-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-200 transition"
                  />
                  <button
                    onClick={saveTitle}
                    disabled={saving || !editTitle.trim()}
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white font-medium hover:bg-indigo-700 disabled:opacity-40 transition"
                  >
                    {saving ? "저장 중…" : "저장"}
                  </button>
                  <button
                    onClick={() => { setEditTitle(todo.title); setEditing(false); }}
                    className="rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-500 hover:bg-gray-50 transition"
                  >
                    취소
                  </button>
                </div>
              ) : (
                <div className="flex items-start gap-2 group">
                  <p className={`flex-1 text-lg font-medium leading-relaxed ${
                    todo.completed ? "line-through text-gray-400" : "text-gray-800"
                  }`}>
                    {todo.title}
                  </p>
                  <button
                    onClick={() => setEditing(true)}
                    aria-label="제목 수정"
                    className="flex-shrink-0 mt-0.5 text-gray-300 hover:text-indigo-500 opacity-0 group-hover:opacity-100 transition"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
                      stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
                      className="w-4 h-4">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                    </svg>
                  </button>
                </div>
              )}
            </div>

            {/* Dates */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">생성일</p>
                <p className="text-sm text-gray-600">{formatDate(todo.createdAt)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">수정일</p>
                <p className="text-sm text-gray-600">{formatDate(todo.updatedAt)}</p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <button
                onClick={toggleCompleted}
                className={`flex-1 rounded-xl py-3 text-sm font-semibold transition ${
                  todo.completed
                    ? "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    : "bg-indigo-600 text-white hover:bg-indigo-700"
                }`}
              >
                {todo.completed ? "완료 취소" : "완료로 표시"}
              </button>
              <button
                onClick={deleteTodo}
                disabled={deleting}
                className="flex items-center gap-2 rounded-xl border border-red-200 px-5 py-3 text-sm font-semibold text-red-500 hover:bg-red-50 disabled:opacity-40 transition"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
                  className="w-4 h-4">
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6l-1 14H6L5 6" />
                  <path d="M10 11v6M14 11v6" />
                  <path d="M9 6V4h6v2" />
                </svg>
                {deleting ? "삭제 중…" : "삭제"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
