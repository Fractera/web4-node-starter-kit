// 901-5 (Roma 3111: «голосовой набор … кнопка загрузки документы или изображения»): one saver for both windows of an answer card — the
// Pult (`/api/node/tg-app`, signed by the bot) and the panel (`/api/node/person-asks`, signed in). A file comes as base64 inside the JSON
// body (Next 16's proxy buffers at most 10 MB of a body — the store keeps a file ≤ 7 MB); the voice of the Pult is transcribed by the
// node's one transcription (`_tools/voice-input/server/transcribe.ts`), the language the person's.
import asks from "@/lib/node/person-asks.cjs"
import { transcribeAudio } from "@/_tools/voice-input/server/transcribe"
import keyCard from "@/lib/node/openai-key-card.cjs"
import { openAiKey } from "@/lib/openai-key"

const ROOT = process.cwd()
const B64 = /^[A-Za-z0-9+/]+={0,2}$/
const AUDIO_MAX = 8 * 1024 * 1024

type Out = { ok: true; [k: string]: unknown } | { ok: false; reason: string; status: number; card?: string }

function bytes(v: unknown, max: number): Buffer | null {
  if (typeof v !== "string" || !v || v.length > Math.ceil((max * 4) / 3) + 4 || !B64.test(v)) return null
  const b = Buffer.from(v, "base64")
  return b.length ? b : null
}

/** `{ attach: { name, type, data } }` or `{ unattach: "<name>" }` on an open answer card. */
export function fileAction(id: string, body: { attach?: unknown; unattach?: unknown } | null): Out {
  if (typeof body?.unattach === "string") {
    return asks.unattach(ROOT, id, body.unattach) ? { ok: true } : { ok: false, reason: "gone", status: 410 }
  }
  const f = body?.attach as { name?: unknown; type?: unknown; data?: unknown } | undefined
  const data = bytes(f?.data, asks.FILE_MAX + 1)
  if (!data) return { ok: false, reason: typeof f?.data === "string" && f.data.length > asks.FILE_MAX ? "file-too-big" : "file-empty", status: 400 }
  const r = asks.attach(ROOT, id, { name: f?.name, type: f?.type, data }) as { ok: true; file: unknown } | { ok: false; reason: string }
  if (!r.ok) return { ok: false, reason: r.reason, status: r.reason === "gone" ? 410 : 400 }
  console.log(`[node/person-asks] a file attached to ${id} (${data.length} bytes)`)
  return { ok: true, file: r.file }
}

/** The Pult's voice: `{ audio: base64, type }` → the text, in the person's language (the Pult's own, from the bot). */
export async function transcribeVoice(body: { audio?: unknown; type?: unknown } | null, lang: string): Promise<Out> {
  const data = bytes(body?.audio, AUDIO_MAX)
  if (!data) return { ok: false, reason: "no-audio", status: 400 }
  const type = typeof body?.type === "string" && /^audio\/[\w.+-]+/.test(body.type) ? body.type.split(";")[0] : "audio/webm"
  const ext = /mp4|m4a|aac/.test(type) ? "m4a" : /ogg/.test(type) ? "ogg" : /mpeg|mp3/.test(type) ? "mp3" : /wav/.test(type) ? "wav" : "webm"
  const file = new File([new Uint8Array(data)], `speech.${ext}`, { type })
  // 901-8 (✗ 2026-12-03 15:20: the key saved at 15:19 was not used — the tool reads the process's env, loaded at its start, before the
  // file): the node's key is read fresh from its file for this one call, as the panel's door does, then the env is put back
  const key = openAiKey(null)
  if (!key) { const said = (await keyCard.forRefusal(process.cwd(), "no-key").catch(() => null)) as { reason: string; card?: string } | null; return { ok: false, reason: said?.reason ?? "no-key", status: 409, ...(said?.card ? { card: said.card } : {}) } }
  const had = process.env.OPENAI_API_KEY
  process.env.OPENAI_API_KEY = key
  let r: Awaited<ReturnType<typeof transcribeAudio>>
  try { r = await transcribeAudio(file, lang) } finally { if (had === undefined) delete process.env.OPENAI_API_KEY; else process.env.OPENAI_API_KEY = had }
  if (!r.ok) {
    // 901-7 (Roma 3174): a missing or dead key is said as it is, and its card waits in the panel and the Pult; money at OpenAI — the same
    const said = (await keyCard.forRefusal(process.cwd(), r.reason ?? "").catch(() => null)) as { reason: string; card?: string } | null
    if (said) return { ok: false, reason: said.reason, status: 409, ...(said.card ? { card: said.card } : {}) }
    return { ok: false, reason: r.reason ?? "transcribe-failed", status: r.status }
  }
  return { ok: true, text: r.text }
}
