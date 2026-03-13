"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Post = {
  id: number;
  title: string;
  content: string;
  authorId: number;
  author?: { name: string };
};

type User = {
  id: number;
  name: string;
};

export default function PostsClientComplete() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [authorId, setAuthorId] = useState<string>("");
  const [editingId, setEditingId] = useState<number | null>(null);

  async function loadData() {
    const [postRes, userRes] = await Promise.all([
      fetch("/api/posts"),
      fetch("/api/users"),
    ]);
    setPosts(await postRes.json());
    setUsers(await userRes.json());
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const payload = { title, content, authorId: parseInt(authorId) };

    if (editingId === null) {
      await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } else {
      await fetch("/api/posts", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: editingId, ...payload }),
      });
    }

    resetForm();
    loadData();
  }

  async function remove(id: number) {
    if (!confirm("ลบโพสต์นี้ใช่หรือไม่?")) return;
    await fetch("/api/posts", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
    });
    loadData();
  }

  function edit(post: Post) {
    setEditingId(post.id);
    setTitle(post.title);
    setContent(post.content);
    setAuthorId(post.authorId.toString());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resetForm() {
    setTitle("");
    setContent("");
    setAuthorId("");
    setEditingId(null);
  }

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto">

        {/* Main Form Card */}
        <div className="bg-white shadow-[0_20px_50px_rgba(0,0,0,0.05)] rounded-[2rem] overflow-hidden border border-slate-100 mb-12">
          <div className="bg-indigo-600 px-8 py-10 text-white relative">
            <div className="relative z-10 text-center">
              <h2 className="text-3xl font-extrabold tracking-tight">
                {editingId ? "✏️ Edit Your Story" : "🚀 Create New Post"}
              </h2>
              <p className="text-indigo-100/80 mt-2 font-light">Share your thoughts and inspire others</p>
            </div>
            {/* Decorative circles */}
            <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-indigo-500 rounded-full opacity-20"></div>
          </div>

          <div className="p-8 sm:p-10">
            <form onSubmit={submit} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs uppercase tracking-widest font-bold text-slate-400 mb-2 ml-1">Author</label>
                  <select
                    className="w-full border border-slate-200 rounded-2xl px-4 py-3 focus:ring-4 focus:ring-indigo-50 focus:border-indigo-500 outline-none transition-all bg-slate-50/50"
                    value={authorId}
                    onChange={(e) => setAuthorId(e.target.value)}
                    required
                  >
                    <option value="">Select someone...</option>
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>{u.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-widest font-bold text-slate-400 mb-2 ml-1">Title</label>
                  <input
                    className="w-full border border-slate-200 rounded-2xl px-4 py-3 focus:ring-4 focus:ring-indigo-50 focus:border-indigo-500 outline-none transition-all bg-slate-50/50"
                    placeholder="Enter a catchy title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-widest font-bold text-slate-400 mb-2 ml-1">Content</label>
                <textarea
                  className="w-full border border-slate-200 rounded-2xl px-4 py-3 focus:ring-4 focus:ring-indigo-50 focus:border-indigo-500 outline-none transition-all bg-slate-50/50 min-h-[150px] resize-none"
                  placeholder="Tell your story here..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  required
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-4 pt-2">
                <button
                  type="submit"
                  className={`flex-[2] py-4 rounded-2xl text-white font-bold tracking-wide transition-all shadow-lg active:scale-95
                    ${editingId ? "bg-amber-500 hover:bg-amber-600 shadow-amber-200" : "bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200"}`}
                >
                  {editingId ? "SAVE CHANGES" : "PUBLISH POST"}
                </button>

                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="flex-1 py-4 rounded-2xl bg-slate-100 text-slate-600 font-bold hover:bg-slate-200 transition-all active:scale-95"
                  >
                    CANCEL
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>

        {/* Feed Section */}
        <div className="space-y-6">
          <div className="flex items-center gap-4 mb-8">
            <h3 className="text-2xl font-black text-slate-800 italic uppercase tracking-tighter">The Feed</h3>
            <div className="h-px flex-1 bg-slate-200"></div>
          </div>

          {posts.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-[2rem] border-2 border-dashed border-slate-100">
               <span className="text-4xl">📭</span>
               <p className="text-slate-400 mt-4 font-medium">No stories found. Start writing!</p>
            </div>
          ) : (
            <div className="grid gap-6">
              {posts.map((p) => (
                <div key={p.id} className="group bg-white border border-slate-100 rounded-[1.5rem] p-6 hover:shadow-[0_15px_30px_rgba(0,0,0,0.04)] hover:-translate-y-1 transition-all duration-300">
                  <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center text-[10px] font-bold text-indigo-600 uppercase shadow-sm">
                          {p.author?.name?.charAt(0) || "A"}
                        </div>
                        <span className="text-[11px] font-black tracking-widest text-indigo-500 uppercase">
                          {p.author?.name || "Anonymous"}
                        </span>
                      </div>
                      <h4 className="text-xl font-bold text-slate-800 mb-2 group-hover:text-indigo-600 transition-colors leading-snug">
                        {p.title}
                      </h4>
                      <p className="text-slate-500 text-sm leading-relaxed line-clamp-2">
                        {p.content}
                      </p>
                    </div>

                    <div className="flex sm:flex-col gap-2 w-full sm:w-auto border-t sm:border-t-0 pt-4 sm:pt-0">
                      <button 
                        onClick={() => edit(p)} 
                        className="flex-1 px-6 py-2 bg-[#FFC107] hover:bg-[#FFB300] text-white font-bold rounded-xl text-xs transition-all shadow-sm hover:shadow-md active:scale-95"
                      >
                        Edit
                      </button>
                      <button 
                        onClick={() => remove(p.id)} 
                        className="flex-1 px-6 py-2 bg-[#FF3B30] hover:bg-[#E6352B] text-white font-bold rounded-xl text-xs transition-all shadow-sm hover:shadow-md active:scale-95"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}