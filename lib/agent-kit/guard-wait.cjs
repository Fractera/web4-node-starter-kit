// THE AGENT ALWAYS HEARS THE PERSON — THE WAIT GUARD (node step 946-1). A hook of Claude Code `PreToolUse` (Bash | PowerShell) that the
// bridge gives every session with a Telegram channel — the main agent and every element (behind a wall through the hook relay).
//
// ✗ 2026-12-10 17:26–17:36 on fractera.ai (its main agent's report, forwarded by Roma 2026-12-11, Telegram 415): the main agent ran ONE
// command — a task to the site and `for … sleep 10` waiting for its commit — for 590 s. A message of the person reaches the agent only
// between tool calls, so for ten minutes it heard nothing: «Я тебе пишу уже 5 минут, ты даже не моргаешь … Как будто умер». A permission
// question of the element sank in the same queue and was denied by its timeout. Claude Code forbids a bare foreground `sleep`; a loop
// with `sleep` inside walked around it.
// The rule: a session that talks to a person never holds the foreground longer than a minute. Refused, with the way:
//   · `timeout` over 60 s without `run_in_background`;
//   · a wait loop (`for` / `while` / `until` with `sleep` inside) in the foreground, whatever its timeout;
//   · a lone `sleep` over 30 s in the foreground.
// The way: the same command with `run_in_background: true`, then END THE TURN — the notification of its end wakes the agent, and the
// person's messages are read meanwhile. A named exception for a command that truly cannot go to the background: `# foreground: <why>` at
// its end (never for a wait loop). Any error of parsing — pass: the guard never breaks ordinary work.
// Contract (code.claude.com/docs/en/hooks): JSON on stdin — `tool_name`, `tool_input.{command, timeout, run_in_background}`; a refusal —
// stdout `hookSpecificOutput.permissionDecision: "deny"` with its reason (the agent reads it), exit 0. No model, no network.
'use strict'

const LIMIT_MS = 60_000
const SLEEP_S = 30

const REASON = {
  timeout: (s) => `Blocked by the node: a foreground command of ${s} s would leave the person in Telegram unheard — their messages reach you only between tool calls (step 946). Run the same command with run_in_background: true and END YOUR TURN: its end wakes you by itself, and you read the person meanwhile. A command that truly cannot go to the background: add «# foreground: <why>» at its end.`,
  loop: () => 'Blocked by the node: a wait loop with sleep in the foreground leaves the person in Telegram unheard for its whole length (step 946; ✗ fractera.ai 2026-12-10: ten minutes deaf). Run it with run_in_background: true (or wait for the event itself: a notification, «done», a card) and END YOUR TURN — its end wakes you.',
  sleep: (s) => `Blocked by the node: sleep ${s} in the foreground leaves the person in Telegram unheard (step 946). Do not wait by sleeping: run what you wait for in the background with run_in_background: true and END YOUR TURN — its end wakes you.`,
}

const LOOP = /\b(for|while|until)\b[\s\S]*?\b(do)\b[\s\S]*?\b(sleep|Start-Sleep)\b[\s\S]*?\b(done)\b|\b(while|for)\s*\([\s\S]*?\)\s*\{[\s\S]*?\bStart-Sleep\b/i
const SLEEPS = /(?:^|[\s;&|(])(?:sleep|Start-Sleep(?:\s+-Seconds)?)\s+(\d+(?:\.\d+)?)(m|h)?\b/gi
const EXCEPT = /#\s*foreground:\s*\S/i

/** The reason of a refusal, or null. `input` — tool_input of Bash | PowerShell. */
function verdict(input) {
  const i = input && typeof input === 'object' ? input : {}
  if (i.run_in_background === true) return null
  const cmd = String(i.command ?? '')
  if (!cmd) return null
  if (LOOP.test(cmd)) return REASON.loop()
  if (EXCEPT.test(cmd)) return null
  let longest = 0
  for (const m of cmd.matchAll(SLEEPS)) longest = Math.max(longest, Number(m[1]) * (m[2] === 'h' ? 3600 : m[2] === 'm' ? 60 : 1))
  if (longest > SLEEP_S) return REASON.sleep(longest)
  const t = Number(i.timeout)
  if (Number.isFinite(t) && t > LIMIT_MS) return REASON.timeout(Math.round(t / 1000))
  return null
}

module.exports = { verdict, LIMIT_MS, SLEEP_S }

if (require.main === module) {
  let raw = ''
  process.stdin.setEncoding('utf8')
  process.stdin.on('data', (d) => { raw += d })
  process.stdin.on('end', () => {
    try {
      const ev = JSON.parse(raw || '{}')
      if (!/^(Bash|PowerShell)$/.test(String(ev.tool_name ?? ''))) process.exit(0)
      const why = verdict(ev.tool_input)
      if (why) process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: why } }))
    } catch { /* the guard never breaks a session */ }
    process.exit(0)
  })
}
