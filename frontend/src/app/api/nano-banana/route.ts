import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

type GeneratePayload = {
    canonicalKey: string;
    citation?: string;
    devata?: string;
    rishi?: string;
    devanagari?: string;
    meaning?: string;
    accentHex?: string;
    blendHex?: string;
    customPrompt?: string;
    assetFolder?: "generated" | "deities";
};

function safeFilename(key: string): string {
    return key.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 80);
}

/**
 * Generates a crisp atmospheric SVG fallback artwork tailored to the shloka's
 * deity/rishi colors when GEMINI_API_KEY is not configured yet, so the UI
 * morphs cleanly into Focus Image Mode immediately.
 */
function buildProceduralVedicSvg(payload: GeneratePayload): string {
    const blend = payload.blendHex ?? "#12100d";
    const accent = payload.accentHex ?? "#e2be79";
    const devata = (payload.devata ?? "वेदः").replace(/[<>&"]/g, "");
    const citation = (payload.citation ?? payload.canonicalKey).replace(/[<>&"]/g, "");

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 640">
  <defs>
    <radialGradient id="sun" cx="50%" cy="38%" r="55%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.82"/>
      <stop offset="45%" stop-color="${accent}" stop-opacity="0.24"/>
      <stop offset="100%" stop-color="${blend}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0a0d14"/>
      <stop offset="55%" stop-color="${blend}"/>
      <stop offset="100%" stop-color="${blend}"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="640" fill="url(#sky)"/>
  <circle cx="600" cy="245" r="340" fill="url(#sun)"/>
  <g stroke="${accent}" stroke-opacity="0.28" fill="none">
    <circle cx="600" cy="245" r="110" stroke-width="1.5"/>
    <circle cx="600" cy="245" r="175" stroke-width="1"/>
    <circle cx="600" cy="245" r="245" stroke-width="0.8" stroke-dasharray="6 8"/>
  </g>
  <path d="M0 490 Q300 410 600 465 T1200 440 L1200 640 L0 640 Z" fill="${blend}" opacity="0.85"/>
  <path d="M0 545 Q380 495 720 535 T1200 515 L1200 640 L0 640 Z" fill="#07090d" opacity="0.72"/>
  <text x="600" y="255" text-anchor="middle" fill="#fffaf0" font-family="serif" font-size="44" opacity="0.9">${devata}</text>
  <text x="600" y="305" text-anchor="middle" fill="${accent}" font-family="serif" font-size="18" letter-spacing="4" opacity="0.82">${citation}</text>
</svg>`;
}

export async function POST(request: Request) {
    try {
        const body = (await request.json()) as GeneratePayload;
        if (!body.canonicalKey) {
            return NextResponse.json({ error: "canonicalKey is required" }, { status: 400 });
        }

        const safe = safeFilename(body.canonicalKey);
        const folder = body.assetFolder === "deities" ? "deities" : "generated";
        const outDir = path.join(process.cwd(), "public", "art", folder);
        await mkdir(outDir, { recursive: true });

        // Return cached Nano Banana PNG if already generated
        const pngPath = path.join(outDir, `${safe}.png`);
        try {
            await readFile(pngPath);
            return NextResponse.json({
                imageUrl: `/art/${folder}/${safe}.png`,
                source: "nano-banana-cache",
            });
        } catch {
            // Not cached yet
        }

        const apiKey =
            process.env.GEMINI_API_KEY ||
            process.env.GOOGLE_API_KEY ||
            process.env.VEDAGRAPH_LLM_API_KEY ||
            "";

        if (apiKey) {
            const prompt = body.customPrompt?.trim()
                ? body.customPrompt.trim()
                : [
                      `Create a majestic, atmospheric, mythic editorial illustration for Vedic mantra ${body.citation ?? body.canonicalKey}.`,
                      body.devata ? `Primary deity & cosmic force: ${body.devata}.` : "",
                      body.rishi ? `Seer (Rishi): ${body.rishi}.` : "",
                      body.meaning ? `Essence & imagery: ${body.meaning.slice(0, 260)}` : "",
                      "Style: painterly dark obsidian-and-gold epic graphic novel art, dramatic lighting, rich atmospheric sky, no text or watermarks in the image, composed for top-half hero framing.",
                  ]
                      .filter(Boolean)
                      .join(" ");

            const res = await fetch(
                `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent?key=${encodeURIComponent(apiKey)}`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        contents: [{ parts: [{ text: prompt }] }],
                        generationConfig: { responseModalities: ["IMAGE"] },
                    }),
                },
            );

            if (res.ok) {
                const json = (await res.json()) as {
                    candidates?: Array<{
                        content?: {
                            parts?: Array<{
                                inlineData?: { mimeType?: string; data?: string };
                            }>;
                        };
                    }>;
                };
                const part = json.candidates?.[0]?.content?.parts?.find(
                    (p) => p.inlineData?.data,
                );
                if (part?.inlineData?.data) {
                    const buf = Buffer.from(part.inlineData.data, "base64");
                    await writeFile(pngPath, buf);
                    return NextResponse.json({
                        imageUrl: `/art/${folder}/${safe}.png`,
                        source: "nano-banana",
                    });
                }
            }
        }

        // Graceful procedural SVG fallback when GEMINI_API_KEY is absent
        const svgPath = path.join(outDir, `${safe}.svg`);
        await writeFile(svgPath, buildProceduralVedicSvg(body), "utf8");
        return NextResponse.json({
            imageUrl: `/art/${folder}/${safe}.svg`,
            source: "procedural-fallback",
            note: "Set GEMINI_API_KEY in .env to generate photographic Nano Banana (gemini-2.5-flash-image) artwork.",
        });
    } catch (err) {
        return NextResponse.json(
            { error: err instanceof Error ? err.message : "Image generation failed" },
            { status: 500 },
        );
    }
}
