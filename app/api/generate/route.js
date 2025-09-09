import { NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(req) {
  try {
    const { prompt, size } = await req.json();
    if (!prompt) return NextResponse.json({ error: "No prompt" }, { status: 400 });
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({ error: "Missing OPENAI_API_KEY" }, { status: 500 });
    }

    // 지원값만 허용 (그 외는 기본 정사각)
    const allowed = ["1024x1024", "1024x1536", "1536x1024", "auto"];
    const sz = allowed.includes(size) ? size : "1024x1024";

    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      organization: process.env.OPENAI_ORG_ID, // 없어도 OK
    });

    // 1차: gpt-image-1 (조직 미인증 403 가능)
    const tryGpt = () =>
      openai.images.generate({
        model: "gpt-image-1",
        prompt: `cute sticker emoji, simple thick outline, flat colors, high contrast, plain background, ${prompt}`,
        size: sz,
      });

    // 2차: dall-e-3 폴백 (auto 미지원 → 정사각 고정)
    const tryDalle = () =>
      openai.images.generate({
        model: "dall-e-3",
        prompt: `cute sticker emoji, simple thick outline, flat colors, high contrast, plain background, ${prompt}`,
        size: sz === "auto" ? "1024x1024" : sz,
      });

    let result;
    try {
      result = await tryGpt();
    } catch (err) {
      const msg = `${err?.status || ""} ${err?.message || ""}`.toLowerCase();
      const org403 = err?.status === 403 && msg.includes("organization") && msg.includes("verify");
      if (org403) result = await tryDalle();
      else return NextResponse.json({ error: err?.message || "OpenAI error" }, { status: err?.status || 500 });
    }

    const item = result?.data?.[0];
    const image = item?.b64_json ? `data:image/png;base64,${item.b64_json}` : item?.url || null;
    if (!image) return NextResponse.json({ error: "No image in response" }, { status: 502 });

    return NextResponse.json({ image });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: e?.message || "Server error" }, { status: 500 });
  }
}
