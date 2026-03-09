import { NextResponse } from "next/server";

const DEEPSEEK_API_URL = "https://api.deepseek.com/chat/completions";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const message: string | undefined = body?.message;

    if (!message || typeof message !== "string") {
      return NextResponse.json(
        { error: "message 字段必填" },
        { status: 400 }
      );
    }

    const apiKey = process.env.DEEPSEEK_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "还没有配置 DeepSeek 的 API Key。" },
        { status: 500 }
      );
    }

    const dsRes = await fetch(DEEPSEEK_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: [
          {
            role: "user",
            content: message,
          },
        ],
      }),
    });

    if (!dsRes.ok) {
      const text = await dsRes.text();
      return NextResponse.json(
        { error: `DeepSeek 接口返回错误：${dsRes.status} ${text}` },
        { status: 500 }
      );
    }

    const data = await dsRes.json();
    const reply: string =
      data?.choices?.[0]?.message?.content ?? "AI 没有返回内容。";

    return NextResponse.json({ reply });
  } catch (error) {
    return NextResponse.json(
      { error: "服务器内部错误，稍后再试。" },
      { status: 500 }
    );
  }
}

