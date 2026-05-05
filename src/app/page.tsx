"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface Todo {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
}

const USER_ID = "user-1";

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    fetchTodos();
  }, []);

  async function fetchTodos() {
    try {
      const res = await fetch("/api/todos");
      const data = await res.json();
      setTodos(data.todos ?? []);
    } catch {
      console.error("목록을 불러오지 못했습니다.");
    } finally {
      setLoading(false);
    }
  }

  async function addTodo() {
    const title = input.trim();
    if (!title) return;
    setAdding(true);
    try {
      const res = await fetch("/api/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, userId: USER_ID }),
      });
      if (!res.ok) throw new Error();
      const todo = await res.json();
      setTodos((prev) => [todo, ...prev]);
      setInput("");
    } catch {
      console.error("항목 추가에 실패했습니다.");
    } finally {
      setAdding(false);
    }
  }

  async function toggleTodo(id: string, completed: boolean) {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !completed } : t))
    );
    try {
      const res = await fetch(`/api/todos/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !completed }),
      });
      if (!res.ok) throw new Error();
    } catch {
      setTodos((prev) =>
        prev.map((t) => (t.id === id ? { ...t, completed } : t))
      );
      console.error("상태 변경에 실패했습니다.");
    }
  }

  async function deleteTodo(id: string) {
    setTodos((prev) => prev.filter((t) => t.id !== id));
    try {
      const res = await fetch(`/api/todos/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
    } catch {
      await fetchTodos();
      console.error("삭제에 실패했습니다.");
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") addTodo();
  }

  const remaining = todos.filter((t) => !t.completed).length;

  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-50 to-blue-100 flex items-start justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-indigo-700 tracking-tight">Todo</h1>
          {!loading && (
            <p className="mt-1 text-sm text-gray-500">
              {remaining > 0 ? `${remaining}개 남음` : "모두 완료했습니다 🎉"}
            </p>
          )}
        </div>

        {/* Input */}
        <div className="flex gap-2 mb-6">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="할 일을 입력하세요"
            className="flex-1 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm shadow-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-200 transition"
          />
          <button
            onClick={addTodo}
            disabled={adding || !input.trim()}
            className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            {adding ? "추가 중…" : "추가"}
          </button>
        </div>

        {/* List */}
        <div className="rounded-2xl bg-white shadow-md overflow-hidden">
          {loading ? (
            <div className="py-16 text-center text-sm text-gray-400">불러오는 중…</div>
          ) : todos.length === 0 ? (
            <div className="py-16 text-center text-sm text-gray-400">
              할 일이 없습니다. 새 항목을 추가해보세요!
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {todos.map((todo) => (
                <li
                  key={todo.id}
                  className="flex items-center gap-3 px-5 py-4 group hover:bg-gray-50 transition"
                >
                  {/* Checkbox */}
                  <button
                    onClick={() => toggleTodo(todo.id, todo.completed)}
                    aria-label={todo.completed ? "완료 취소" : "완료로 표시"}
                    className={`flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition ${
                      todo.completed
                        ? "bg-indigo-500 border-indigo-500"
                        : "border-gray-300 hover:border-indigo-400"
                    }`}
                  >
                    {todo.completed && (
                      <svg
                        viewBox="0 0 12 12"
                        fill="none"
                        className="w-3 h-3"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M2 6l3 3 5-5"
                          stroke="white"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </button>

                  {/* Title */}
                  <Link
                    href={`/todos/${todo.id}`}
                    className={`flex-1 text-sm leading-relaxed hover:text-indigo-600 transition ${
                      todo.completed
                        ? "line-through text-gray-400"
                        : "text-gray-700"
                    }`}
                  >
                    {todo.title}
                  </Link>

                  {/* Delete */}
                  <button
                    onClick={() => deleteTodo(todo.id)}
                    aria-label="삭제"
                    className="flex-shrink-0 text-gray-300 hover:text-red-400 opacity-0 group-hover:opacity-100 transition"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="w-4 h-4"
                    >
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6l-1 14H6L5 6" />
                      <path d="M10 11v6M14 11v6" />
                      <path d="M9 6V4h6v2" />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer counts */}
        {!loading && todos.length > 0 && (
          <p className="mt-4 text-center text-xs text-gray-400">
            전체 {todos.length}개 · 완료 {todos.length - remaining}개
          </p>
        )}
      </div>
    </main>
  );
}
