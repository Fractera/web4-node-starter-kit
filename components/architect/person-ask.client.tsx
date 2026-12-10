"use client"
// @local — the core panel's action request window (761-16, look 761-16c); the elements' own windows come through their template

import { useCallback, useEffect, useRef, useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { PersonAskCard, type Ask } from "./person-ask-card.client"
import type { PersonAskUi } from "./person-ask.i18n"
import { MainChannelBand, type MainChannel } from "./main-channel-band.client"
import type { MainChannelBandUi } from "./main-channel-band.i18n"
import type { AppDialogUi } from "@/components/dialog/app-dialog.i18n"

// ДЕЙСТВИЕ ЧЕЛОВЕКА — МАЯЧОК ВНИЗУ СПРАВА НА КАЖДОЙ СТРАНИЦЕ ПУЛЬТА (узел, шаг 761-16, вид 761-16c). Владелец 2026-11-16:
// «уведомление на экране которое невозможно пропустить … и подтвердить о его завершении»; «need create speciao design and auto hidden
// tools»; вариант C (16:30, «мне нравится твой выбор»). Новый запрос раскрывает карточку сам; 30 секунд без касания — карточка
// сворачивается в пульсирующий маячок с числом. Исчезает только по «Готово», которое будит того, кто просил (`/api/node/person-asks`).
// Свежесть: открытие страницы, возврат на вкладку и раз в 15 секунд, пока вкладка видна.

const POLL_MS = 15_000
const COLLAPSE_MS = 30_000

// 781-4: the same poll carries the main agent's channel — the red band on top shows while its Telegram does not hear (no new timer).
export function PersonAsk({ url, ui, lang, dialogUi, band }: { url: string; ui: PersonAskUi; lang: string; dialogUi: AppDialogUi; band?: { ui: MainChannelBandUi; url: string } }) {
  const [asks, setAsks] = useState<Ask[]>([])
  const [channel, setChannel] = useState<MainChannel | null>(null)
  const [index, setIndex] = useState(0)
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [touched, setTouched] = useState(false)
  const known = useRef(new Set<string>())
  // 878-1: the request whose report modal is open — the list stands still until it closes (a refresh or a fresh request never unmounts it)
  const held = useRef<string | null>(null)
  const hold = useCallback((id: string | null) => { held.current = id }, [])

  // a guest or a signed-in non-architect gets 401/403 once — then this page asks no more (no refusal every 15 s in the console)
  const refused = useRef(false)
  // 899-2: «?ask=factory» (the home's third action) opens the factory's card at once; no card yet — the node's bot is not connected
  const want = useRef<string | null>(typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("ask") : null)
  const refresh = useCallback(() => {
    if (refused.current) return
    fetch(url, { cache: "no-store", credentials: "include" })
      .then((r) => { if (r.status === 401 || r.status === 403) refused.current = true; return r.ok ? r.json() : null })
      .then((d: { ok?: boolean; asks?: Ask[]; channel?: MainChannel | null; factoryReady?: boolean } | null) => {
        if (!d?.ok) return
        setChannel(d.channel ?? null)
        if (held.current) return
        const list = d.asks ?? []
        const fresh = list.findIndex((a) => !known.current.has(a.id))
        known.current = new Set(list.map((a) => a.id))
        setAsks(list)
        setIndex((i) => (fresh >= 0 ? fresh : Math.min(i, Math.max(0, list.length - 1))))
        if (fresh >= 0) { setOpen(true); setTouched(false) }
        if (want.current === "factory") {
          want.current = null
          if (window.location.search.includes("ask=")) window.history.replaceState(null, "", window.location.pathname)
          const at = list.findIndex((a) => a.secret?.kind === "bot-factory")
          if (at >= 0) { setIndex(at); setOpen(true); setTouched(true) } else if (d.factoryReady) { toast.success(ui.factoryReady) } else { toast.error(ui.noBotYet) }
        }
        if (list.length === 0) setOpen(false)
      })
      .catch(() => {})
  }, [url, ui.noBotYet, ui.factoryReady])

  // 899-2: the home's action is a client-side link (the beacon stays mounted) — its press is taken here and opens the card at once
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href*='ask=factory']")
      if (!a) return
      e.preventDefault()
      want.current = "factory"
      refresh()
    }
    document.addEventListener("click", onClick, true)
    return () => document.removeEventListener("click", onClick, true)
  }, [refresh])

  useEffect(() => {
    refresh()
    const onVisible = () => { if (document.visibilityState === "visible") refresh() }
    document.addEventListener("visibilitychange", onVisible)
    const t = window.setInterval(() => { if (document.visibilityState === "visible") refresh() }, POLL_MS)
    return () => { document.removeEventListener("visibilitychange", onVisible); window.clearInterval(t) }
  }, [refresh])

  // the person's own words «auto hidden»: an untouched card folds into the beacon; a touch keeps it open until they fold it
  useEffect(() => {
    if (!open || touched) return
    const t = window.setTimeout(() => setOpen(false), COLLAPSE_MS)
    return () => window.clearTimeout(t)
  }, [open, touched, index])

  const done = useCallback(async (a: Ask, reply?: string) => {
    setBusy(true)
    try {
      const r = await fetch(url, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(reply ? { id: a.id, reply } : { id: a.id }) })
      const d = (await r.json().catch(() => null)) as { ok?: boolean; reason?: string; paid?: boolean; claimed?: boolean } | null
      // 833-6: a sign-in window stays until the element's own Claude account is signed in — said in words, the card stays
      if (d?.reason === "not-signed-in") { toast.error(ui.notSignedIn); return }
      // 881-3: a payer's window stays until the store says paid — the core asked it, nobody was woken
      if (d?.reason === "not-paid") { toast.error(ui.notPaid); return }
      // 893-3: a tag check — the node did not see the release's tag yet; the card stays
      if (d?.reason === "tag-missing") { toast.error(ui.tagMissing); return }
      if (d?.reason === "no-bot-yet") { toast.error(ui.noBotYet); return }
      // 899-3: a start card stays until its action is done
      if (d?.reason === "start-not-done") { toast.error(ui.startNotDone); return }
      if (d?.reason === "answer-empty") { toast.error(ui.answerEmpty); return }
      if (d?.reason === "bad-zone") { toast.error(ui.badZone); return }
      if (!r.ok || !d?.ok) throw new Error(String(r.status))
      // 893-7 (Roma 2860): a claimed card stays «Проверяю…» until the asker's verdict — the press alone never closes it
      if (d.claimed) { setAsks((list) => list.map((x) => (x.id === a.id ? { ...x, claimedAt: new Date().toISOString(), again: null, ...(reply ? { reply } : {}) } : x))); toast.success(ui.claimed); return }
      const rest = asks.filter((x) => x.id !== a.id)
      known.current.delete(a.id)
      setAsks(rest)
      setIndex((i) => Math.min(i, Math.max(0, rest.length - 1)))
      if (rest.length === 0) setOpen(false)
      toast.success(d?.paid ? ui.paid : ui.sent)
    } catch {
      toast.error(ui.failed)
    } finally {
      setBusy(false)
    }
  }, [url, ui, asks])

  // 940-2 (Roma 119/121): «Отменить» — the card leaves at once; the door tells its asker (the main agent at once, an element in its queue)
  const cancel = useCallback(async (a: Ask) => {
    setBusy(true)
    try {
      const r = await fetch(url, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: a.id, cancel: true }) })
      const d = (await r.json().catch(() => null)) as { ok?: boolean; reason?: string } | null
      if (d?.reason === "card-keeps-claude") { toast.error(ui.cancelKeeps); return }
      if (!d?.ok && d?.reason !== "gone") throw new Error(String(r.status))
      const rest = asks.filter((x) => x.id !== a.id)
      known.current.delete(a.id)
      setAsks(rest)
      setIndex((i) => Math.min(i, Math.max(0, rest.length - 1)))
      if (rest.length === 0) setOpen(false)
      toast.success(ui.cancelled)
    } catch {
      toast.error(ui.failed)
    } finally {
      setBusy(false)
    }
  }, [url, ui, asks])

  // 944-7 (Roma 296): the answer to a question of Claude Code — pressed in the agent's terminal; only a pressed answer closes the card
  const option = useCallback(async (a: Ask, n: number) => {
    setBusy(true)
    try {
      const r = await fetch(url, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: a.id, option: n }) })
      const d = (await r.json().catch(() => null)) as { ok?: boolean; reason?: string } | null
      if (!d?.ok) { toast.error(`${ui.failedOption} (${d?.reason ?? r.status})`); return }
      toast.success(ui.optionDone)
      refresh()
    } catch { toast.error(ui.failedOption) } finally { setBusy(false) }
  }, [url, ui, refresh])

  // 768: a secret saved by its own field — the door already closed the request; the card only lets it go
  const saved = useCallback((a: Ask) => {
    if (held.current === a.id) held.current = null
    const rest = asks.filter((x) => x.id !== a.id)
    known.current.delete(a.id)
    setAsks(rest)
    setIndex((i) => Math.min(i, Math.max(0, rest.length - 1)))
    if (rest.length === 0) setOpen(false)
  }, [asks])

  const shownBand = band && channel ? <MainChannelBand channel={channel} ui={band.ui} url={band.url} onChanged={refresh} /> : null
  if (asks.length === 0) return shownBand
  const ask = asks[Math.min(index, asks.length - 1)]
  const label = ui.waiting.replace("{n}", String(asks.length))

  return (
    // 773 (the owner, 2026-11-17: «подними его на такую же высоту на какой находится левый индикатор»): bottom-16 like the width
    // badge, so the footer's language switch (35–65 px from the bottom) is free; the ping ring is a picture — it grew to 112 px and
    // took the clicks meant for «RU» (measured with elementFromPoint), so it never catches the pointer.
    <>
    {shownBand}
    <div className="fixed right-4 bottom-16 z-50" data-block="person-ask" data-person-ask-count={asks.length}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button type="button" variant="bare" size="bare" aria-label={label} data-person-ask-beacon
            className="relative grid size-14 place-items-center rounded-full border-4 border-warning bg-background text-2xl font-black text-warning shadow-lg transition-transform active:scale-95">
            <span aria-hidden className="pointer-events-none absolute -inset-1 rounded-full border-4 border-warning/40 animate-ping motion-reduce:animate-none" />
            <span aria-hidden>!</span>
            <Badge className="absolute -top-1 -right-1 min-w-5 border-2 border-background px-1 tabular-nums">{asks.length}</Badge>
          </Button>
        </PopoverTrigger>
        <PopoverContent side="top" align="end" sideOffset={12}
          className="w-[min(28rem,calc(100vw-2rem))] border-l-4 border-l-warning p-4 shadow-xl"
          onOpenAutoFocus={(e) => e.preventDefault()}
          onPointerEnter={() => setTouched(true)} onFocusCapture={() => setTouched(true)}>
          <PersonAskCard key={ask.id} ask={ask} index={Math.min(index, asks.length - 1)} total={asks.length} ui={ui} lang={lang} dialogUi={dialogUi} busy={busy} url={url} onSaved={saved} onHold={hold}
            onStep={(d) => { setTouched(true); setIndex((i) => (i + d + asks.length) % asks.length) }}
            onCollapse={() => setOpen(false)} onDone={(a, reply) => { void done(a, reply) }} onCancel={(a) => { void cancel(a) }} onOption={(a, n) => { void option(a, n) }} />
        </PopoverContent>
      </Popover>
    </div>
    </>
  )
}
