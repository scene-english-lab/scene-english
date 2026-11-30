import { NextResponse } from "next/server";
import { tryLoadScene } from "@/lib/content";

type ChatMessage = { role: "user" | "assistant" | "system"; content: string };

export async function POST(request: Request) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "还没有配置 OPENAI_API_KEY。听力与跟读仍可练习；配好密钥后再做情景对话。",
      },
      { status: 503 },
    );
  }

  let body: { sceneId?: string; messages?: ChatMessage[] };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "请求格式不正确" }, { status: 400 });
  }

  const sceneId = body.sceneId;
  const messages = body.messages ?? [];
  if (!sceneId || !Array.isArray(messages)) {
    return NextResponse.json({ error: "缺少 sceneId 或 messages" }, { status: 400 });
  }

  const scene = tryLoadScene(sceneId);
  if (!scene) {
    return NextResponse.json({ error: "未知场景" }, { status: 404 });
  }

  const vocabList = scene.vocab.map((v) => v.phrase).join("; ");
  const system: ChatMessage = {
    role: "system",
    content: `${scene.roleplay.systemPrompt}

Prefer these phrases when natural: ${vocabList}.
If the learner writes Chinese meta-questions (e.g. meaning), briefly gloss in Chinese then continue the English roleplay.
Keep the conversation inside this scene (${scene.titleZh} / ${scene.id}).
Success checklist for the learner: ${scene.roleplay.successChecklist.join("; ")}.`,
  };

  const baseUrl = (process.env.OPENAI_BASE_URL ?? "https://api.openai.com/v1").replace(
    /\/$/,
    "",
  );
  const model = process.env.OPENAI_MODEL ?? "gpt-4o-mini";

  try {
    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        temperature: 0.7,
        messages: [system, ...messages.filter((m) => m.role !== "system")],
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      return NextResponse.json(
        { error: `模型接口失败：${res.status} ${text.slice(0, 200)}` },
        { status: 502 },
      );
    }

    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const reply = data.choices?.[0]?.message?.content?.trim();
    if (!reply) {
      return NextResponse.json({ error: "模型没有返回内容" }, { status: 502 });
    }
    return NextResponse.json({ reply });
  } catch (err) {
    const message = err instanceof Error ? err.message : "unknown error";
    return NextResponse.json({ error: `网络错误：${message}` }, { status: 502 });
  }
}
