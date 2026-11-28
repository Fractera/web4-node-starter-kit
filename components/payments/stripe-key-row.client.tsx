"use client"
// @local — one row of the Stripe keys page (core step 869): its own words, field, link and save; lives only inside StripeKeys.

import { Check, ExternalLink } from "lucide-react"
import { AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Small } from "@/components/ui/typography"
import type { StripeKeyName, StripeKeyWords } from "./payments.i18n"

// 869 (the owner, 2026-11-28, Telegram 1870): «успешно заданные ключи нужно посвятить зелёным в том числе бейдж» and «под каждым
// секретным ключом нужно поставить кнопку ссылка которая открывает именно этот репозиторий у Stripe». A set key — the success token on
// the badge and the title; its body: the field, where to take it, «Open in Stripe» to that exact page, and «Save», which sends every
// field filled on the page (a mode switch needs the secret and the publishable key together — the door refuses one alone).
export function StripeKeyRow({ name, words, set, value, onValue, onSave, busy, canSave, isSet, notSet, open, save, saving }: {
  name: StripeKeyName
  words: StripeKeyWords
  set: boolean
  value: string
  onValue: (v: string) => void
  onSave: () => void
  busy: boolean
  canSave: boolean
  isSet: string
  notSet: string
  open: string
  save: string
  saving: string
}) {
  const id = `stripe-${name.toLowerCase()}`
  return (
    <AccordionItem value={name} data-block={`stripe-key-${name}`} data-stripe-key={name} data-stripe-set={set ? "yes" : "no"}>
      <AccordionTrigger className="px-4 py-3 hover:no-underline">
        <span className="flex min-w-0 flex-wrap items-center gap-2">
          <span className={set ? "font-medium text-success" : "font-medium text-foreground"}>{words.label}</span>
          <span className={`inline-flex items-center gap-1 rounded-md border px-1.5 text-[length:var(--fs-small)] ${set ? "border-success/50 text-success" : "border-border text-muted-foreground"}`}>
            {set ? <Check aria-hidden className="size-3" /> : null}
            {set ? isSet : notSet}
          </span>
        </span>
      </AccordionTrigger>
      <AccordionContent className="flex flex-col gap-2 px-4" data-block={`stripe-key-${name}-body`}>
        <Small className="text-muted-foreground">{words.where}</Small>
        <a href={words.href} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "outline", size: "sm", className: "w-fit" })} data-stripe-open={name}>
          {open} <ExternalLink aria-hidden data-icon="inline-end" />
        </a>
        <Input
          id={id}
          aria-label={words.label}
          type={name === "STRIPE_PUBLISHABLE_KEY" ? "text" : "password"}
          autoComplete="off"
          spellCheck={false}
          className="font-mono"
          value={value}
          onChange={(e) => onValue(e.target.value)}
        />
        <Small className="text-muted-foreground">{words.hint}</Small>
        <Button type="button" size="sm" className="w-fit" onClick={onSave} disabled={busy || !canSave} data-stripe-save={name}>
          {busy ? saving : save}
        </Button>
      </AccordionContent>
    </AccordionItem>
  )
}
