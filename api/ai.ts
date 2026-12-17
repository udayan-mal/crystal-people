// Vercel Serverless Function & Vite Dev Middleware: keeps GEMINI_API_KEY server-side.
// Supports:
// 1. "refine_review" — Manager AI Review Coach
// 2. "growth_insights" — Employee AI Growth Insights

interface VercelRequest {
  method?: string;
  body?: unknown;
}

interface VercelResponse {
  status: (code: number) => VercelResponse;
  json: (data: unknown) => void;
}

const MODEL_CANDIDATES = [
  'gemini-3.5-flash-lite',
  'gemini-2.5-flash-lite',
] as const;

const RETRYABLE_STATUSES = new Set([429, 500, 502, 503, 504]);

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function callGeminiWithRetry(
  apiKey: string,
  prompt: string
): Promise<{ ok: true; data: unknown } | { ok: false; status: number; message: string }> {
  let lastStatus = 502;
  let lastMessage = 'AI service is temporarily unavailable. Please try again.';

  for (const model of MODEL_CANDIDATES) {
    const delays = [0, 600, 1400];
    for (let attempt = 0; attempt < delays.length; attempt++) {
      if (delays[attempt] > 0) {
        await sleep(delays[attempt]);
      }

      try {
        const geminiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: {
                temperature: 0.4,
                responseMimeType: 'application/json',
              },
            }),
          }
        );

        if (geminiRes.ok) {
          const data = (await geminiRes.json()) as {
            candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
          };
          const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
          if (!rawText) {
            lastStatus = 502;
            lastMessage = 'Empty response from Gemini API.';
            continue;
          }
          return { ok: true, data: JSON.parse(rawText) };
        }

        lastStatus = geminiRes.status;
        if (geminiRes.status === 503 || geminiRes.status === 429) {
          lastMessage =
            'Gemini AI is experiencing temporary high demand. Please try again in a few seconds.';
        } else {
          const errText = await geminiRes.text();
          lastMessage = `Gemini API error (${geminiRes.status}): ${errText}`;
        }

        if (!RETRYABLE_STATUSES.has(geminiRes.status)) {
          break; // Non-retryable (e.g., 400/404) -> move to next candidate model
        }
      } catch (err) {
        lastStatus = 502;
        lastMessage =
          err instanceof Error ? err.message : 'Network error calling Gemini API.';
      }
    }
  }

  return { ok: false, status: lastStatus, message: lastMessage };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: 'GEMINI_API_KEY is not configured on the server.',
    });
  }

  try {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const action = body.action as string;

    const prompt =
      action === 'refine_review'
        ? buildRefinePrompt(body)
        : action === 'growth_insights'
          ? buildGrowthPrompt(body)
          : null;

    if (!prompt) {
      return res.status(400).json({ error: 'Unsupported AI action.' });
    }

    const result = await callGeminiWithRetry(apiKey, prompt);
    if (!result.ok) {
      return res.status(result.status).json({ error: result.message });
    }

    return res.status(200).json(result.data);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown AI error';
    return res.status(500).json({ error: message });
  }
}

function buildRefinePrompt(body: Record<string, unknown>): string {
  return `You are an expert HR & Engineering Manager coach at Crystal Group.
A manager is writing a monthly performance check-in for ${String(body.employeeName)} (${String(body.roleTitle)}, ${String(body.department)}) for ${String(body.reviewMonth)}.

Scores (1 to 5 scale):
- Output Quality: ${String(body.outputQuality)}/5
- Attendance: ${String(body.attendance)}/5
- Teamwork: ${String(body.teamwork)}/5

Manager's rough draft / notes:
"${String(body.draftComment || '')}"

Recent prior reviews for context:
${JSON.stringify(body.recentReviews ?? [])}

Tasks:
1. Write a concise, constructive, specific 2-4 sentence review comment ("refinedComment") using Situation-Behavior-Impact framing. Do not invent fake project names; stick to the manager's notes and score signals.
2. Check for score-comment alignment ("alignmentWarning"): if any score is <= 2 or >= 4 and the manager's draft contradicts or completely ignores that dimension, explain the mismatch in 1 short sentence; otherwise return null.
3. Provide 1 short actionable 1-on-1 coaching tip ("coachingTip") for the manager.

Return strict JSON with keys: "refinedComment" (string), "alignmentWarning" (string or null), "coachingTip" (string).`;
}

function buildGrowthPrompt(body: Record<string, unknown>): string {
  return `You are a supportive career & performance coach at Crystal Group.
Analyze the monthly performance check-in history for ${String(body.employeeName)} (${String(body.roleTitle)}, ${String(body.department)}).

Review History (newest first):
${JSON.stringify(body.reviews ?? [])}

Tasks:
1. "summary": 2-sentence objective synthesis of their recent performance trajectory.
2. "strengths": array of 2-3 concise strength bullets grounded in their scores and manager comments.
3. "focusArea": 1 clear priority area for next month based on the lowest or most volatile dimension/feedback.
4. "actionItems": array of 2-3 concrete, practical habits or steps for next month.

Return strict JSON with keys: "summary" (string), "strengths" (string[]), "focusArea" (string), "actionItems" (string[]).`;
}
