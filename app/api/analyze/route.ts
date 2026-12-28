
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 120;

export async function POST(request: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Gemini API key is not configured." },
        { status: 500 }
      );
    }

    const body = await request.json();
    const url = body.url;

    if (typeof url !== "string") {
      return NextResponse.json(
        { error: "A video URL is required." },
        { status: 400 }
      );
    }

    let parsed: URL;

    try {
      parsed = new URL(url);
    } catch {
      return NextResponse.json(
        { error: "Invalid video URL." },
        { status: 400 }
      );
    }

    const host = parsed.hostname.toLowerCase();
    const validHost =
      host === "youtube.com" ||
      host.endsWith(".youtube.com") ||
      host === "youtu.be" ||
      host === "www.youtube.com";

    if (
      !validHost ||
      !["http:", "https:"].includes(parsed.protocol)
    ) {
      return NextResponse.json(
        { error: "Please use a valid YouTube URL." },
        { status: 400 }
      );
    }

    const prompt = `
Analyze this video and identify up to 8 strong
short-form video moments.

Look for:
- Interesting or surprising statements
- Strong storytelling moments
- Useful information
- Funny or emotional moments
- Strong opening hooks
- Moments that make sense when clipped

Return ONLY valid JSON in this exact structure:

{
  "clips": [
    {
      "title": "Short descriptive title",
      "startSeconds": 45,
      "endSeconds": 85,
      "reason": "Explain why this moment could work as a short clip."
    }
  ]
}

Rules:
- Use timestamps in seconds from the beginning of the video.
- Each clip should generally be between 20 and 90 seconds.
- Do not invent events or timestamps.
- Do not make overlapping recommendations.
- Return fewer clips if the video does not contain enough good moments.
- Return an empty clips array if no suitable moments exist.
`;

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" +
        encodeURIComponent(apiKey),
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  fileData: {
                    mimeType: "video/mp4",
                    fileUri: url
                  }
                },
                {
                  text: prompt
                }
              ]
            }
          ],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.3
          }
        })
      }
    );

    const result = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        {
          error:
            result.error?.message ||
            "Gemini could not analyze this video."
        },
        { status: response.status }
      );
    }

    const text =
      result.candidates?.[0]?.content?.parts
        ?.map((part: { text?: string }) => part.text || "")
        .join("") || "";

    if (!text) {
      throw new Error("Gemini returned an empty response.");
    }

    const parsedResult = JSON.parse(text);

    if (!Array.isArray(parsedResult.clips)) {
      throw new Error("The AI returned an invalid clip list.");
    }

    const clips = parsedResult.clips
      .filter((clip: any) =>
        typeof clip.title === "string" &&
        typeof clip.reason === "string" &&
        Number.isFinite(clip.startSeconds) &&
        Number.isFinite(clip.endSeconds) &&
        clip.startSeconds >= 0 &&
        clip.endSeconds > clip.startSeconds
      )
      .slice(0, 8);

    return NextResponse.json({ clips });

  } catch (error) {
    console.error("ClipForge analysis error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unexpected analysis error."
      },
      { status: 500 }
    );
  }
}
