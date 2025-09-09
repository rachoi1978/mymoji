"use client";
import { useState } from "react";

export default function Page() {
  const [prompt, setPrompt] = useState("");
  const [img, setImg] = useState("");
  const [size, setSize] = useState("1024x1024");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  async function generate() {
    if (!prompt.trim()) return alert("프롬프트를 입력하세요");
    setLoading(true);
    setImg("");
    setErr("");
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, size }),
      });
      const data = await res.json();
      if (res.ok && data?.image) {
        setImg(data.image);
      } else {
        setErr(data?.error || "생성 실패");
      }
    } catch (e) {
      setErr(e?.message || String(e));
    } finally {
      setLoading(false);
    }
  }

  const box = { display: "grid", placeItems: "center", minHeight: "100dvh", padding: "24px" };
  const card = {
    width: "min(92vw,560px)",
    background: "#121218",
    border: "1px solid #232332",
    borderRadius: 16,
    padding: 20,
    boxShadow: "0 6px 30px rgba(0,0,0,.25)",
  };

  return (
    <main style={box}>
      <section style={card}>
        <h1 style={{ margin: "0 0 8px 0" }}>MYMOJI</h1>
        <p style={{ margin: "0 0 16px 0", color: "#9aa0a6" }}>프롬프트를 입력하고 이미지를 생성하세요</p>

        <input
          style={{
            width: "100%",
            padding: "14px 16px",
            borderRadius: 12,
            border: "1px solid #2a2a38",
            outline: "none",
            background: "#0e0e15",
            color: "#e9e9f0",
            marginBottom: 12,
          }}
          placeholder="예: 하트를 든 귀여운 강아지, 스티커 스타일, 투명 배경"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") generate();
          }}
        />

        <div style={{ display: "grid", gridTemplateColumns: "1fr 160px", gap: 8, marginBottom: 8 }}>
          <button
            style={{
              padding: "12px 16px",
              borderRadius: 12,
              border: "1px solid #000",
              background: "#7c93ff",
              color: "#0b0b0e",
              fontWeight: 700,
              cursor: "pointer",
            }}
            onClick={generate}
            disabled={loading}
          >
            {loading ? "생성 중..." : "생성"}
          </button>
          <select
            value={size}
            onChange={(e) => setSize(e.target.value)}
            style={{
              padding: "12px",
              borderRadius: 12,
              border: "1px solid #2a2a38",
              background: "#0e0e15",
              color: "#e9e9f0",
            }}
          >
            <option>1024x1024</option>
            <option>1024x1536</option>
            <option>1536x1024</option>
            <option>auto</option>
          </select>
        </div>

        {err && <p style={{ color: "#ff9b9b", margin: "8px 0 0 0" }}>{err}</p>}

        {img && (
          <div style={{ marginTop: 16, display: "grid", placeItems: "center" }}>
            <img
              src={img}
              alt="mymoji"
              style={{
                width: 256,
                height: 256,
                objectFit: "contain",
                background: "#fff",
                borderRadius: 12,
                border: "1px solid #232332",
              }}
            />
            <a href={img} download="mymoji.png" style={{ marginTop: 12, color: "#aebcff" }}>
              PNG 다운로드
            </a>
          </div>
        )}
      </section>
    </main>
  );
}
