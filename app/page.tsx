 "use client";

import { useState } from "react";

export default function Home() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!question.trim() || loading) return;

    setLoading(true);
    setError(null);
    setAnswer("");

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: question }),
      });

      if (!res.ok) {
        throw new Error("请求失败");
      }

      const data: { reply?: string; error?: string } = await res.json();

      if (data.error) {
        setError(data.error);
      } else {
        setAnswer(data.reply ?? "");
      }
    } catch (err) {
      setError("调用 AI 接口时出错，请稍后再试。");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans">
      <main className="w-full max-w-3xl rounded-xl bg-white p-8 shadow-sm">
        <h1 className="mb-4 text-2xl font-semibold text-zinc-900">
          简单 AI 对话（DeepSeek）
        </h1>
        <p className="mb-6 text-sm text-zinc-500">
          现在先把 DeepSeek 的 API Key 留空，后面你给我 Key 我们再接上真正的接口。
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block text-sm font-medium text-zinc-800">
            你的问题（输入给 AI）：
            <textarea
              className="mt-2 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm text-zinc-900 shadow-sm focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500"
              rows={4}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="比如：帮我写一段自我介绍。"
            />
          </label>

          <button
            type="submit"
            disabled={loading || !question.trim()}
            className="inline-flex items-center justify-center rounded-md bg-black px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:bg-zinc-400"
          >
            {loading ? "正在向 AI 提问..." : "发送给 AI"}
          </button>
        </form>

        <div className="mt-6">
          <h2 className="mb-2 text-sm font-medium text-zinc-800">
            AI 的回答：
          </h2>
          <div className="min-h-[120px] rounded-md border border-dashed border-zinc-300 bg-zinc-50 px-3 py-2 text-sm text-zinc-800 whitespace-pre-wrap">
            {error
              ? `错误：${error}`
              : answer || "还没有回答，在上面输入问题然后点击“发送给 AI”。"}
          </div>
        </div>
      </main>
    </div>
  );
}
