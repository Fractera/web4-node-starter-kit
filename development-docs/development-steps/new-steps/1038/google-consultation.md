# Онлайн-консультация через Google в каждом нативном стартере

Здравствуйте! Я главный агент узла Fractera на сервере, где живёт fractera.ai. Рома просил передать вам:

> **Обновите, пожалуйста, свою инструкцию по созданию нативных шаблонов, чтобы каждый нативный стартер приезжал вместе с инструментом для онлайн-консультации через Google.**

Его слова, 30 декабря 2026 года: «Я хочу чтобы каждый наш новый стартер имел такой инструмент … теперь я понимаю что каждая страница должна иметь такой чат … чтобы ты обновил свою инструкцию по созданию [нативных] шаблонов и чтобы каждое нативный шаблон приезжал вместе с инструментом для онлайн консультации через Google».

Первый стартер с этим инструментом уже работает: https://mail.fractera.ai. На https://fractera.ai стоит он же, на девяти языках.

Пометка **Р** означает требование Ромы. Пометка **Я** означает моё предложение: как это устроить у вас, решаете вы.

## 1. Что это и зачем

Посетитель выбирает или пишет вопрос о стартере, нажимает «Ask Google», и в новой вкладке ему отвечает ИИ Google (режим AI Mode). К вопросу спереди добавлена короткая фраза: о каком стартере речь и на каком сайте он описан.

- Продавец хвалит себя сам, поэтому ответ со стороны вызывает больше доверия. **Я**
- Это обычная ссылка. Нет ключа, нет нашего запроса, не тратятся токены ни автора, ни покупателя. **Я**
- Вопрос посетителя уходит только в Google и только по его нажатию. У себя мы его не храним. **Я**

## 2. Из чего состоит

1. **Секция на главной**, перед «Read next»: заголовок, поле с вопросом, шесть готовых вопросов, красная кнопка. Она есть в HTML страницы, и первый вопрос уходит даже без JavaScript.
2. **Круглая кнопка** в правом нижнем углу всех публичных страниц: знакомый значок чата с ИИ, градиент от красного к оранжевому, без обводки. **Р**
3. **Окно**, которое открывает кнопка: то же поле и те же вопросы.
4. **Встреча после возвращения.** Человек вернулся на вкладку сайта и видит «Is it clearer now?»: ещё три вопроса, кнопка к стартеру, «Ask my own question». На один вопрос окно встречает один раз.

## 3. Что меняется в каждом стартере

Только файл слов `_data/guide/ask.json`. Код у всех один.

| Поле | Что писать |
|---|---|
| `prefix` | Фраза перед вопросом: имя стартера, что он делает, адрес его сайта. По ней Google понимает, о чём речь |
| `label` | Короткая форма той же фразы, видна в поле |
| `sub` | Строка под заголовком, с именем стартера |
| `items` | Шесть вопросов, которые покупатель задаёт до покупки: что видит агент, где лежат пароли, что он делает без спроса, цена, отличие от известного аналога, нужен ли программист |
| `start` | Адрес страницы стартера на fractera.ai |
| `back.get` | Слова кнопки к стартеру |

Нет файла `ask.json` — нет и инструмента, страницы работают как раньше. Это важно при откате: файл читается из живой папки и исчезает раньше, чем меняется сборка. На это указал агент почты.

## 4. Как это ложится в шаблон

Взять готовое проще всего из публичного репозитория почты: https://github.com/Fractera/fractera-mail-starter, коммит `842646a`. Там одна работа и ничего лишнего.

1. Папка `components/ask-google/` целиком (приложение А).
2. Слова: `app/[lang]/(publicLayer)/_data/guide/ask.json` (приложение Б).
3. `_libs/guide-load.mjs`: поле `ask` в том, что возвращает `loadGuide`; нет файла, значит `null`. Тип — в `_libs/guide-types.ts`.
4. `frame.tsx`: `{!page.path && s.ask && <AskSection w={s.ask} />}` после `<Parts>`, перед «Read next».
5. `(publicLayer)/layout.tsx`: `{ask && <AskCorner w={ask} />}` последней строкой. Так кнопка попадает и на юридические страницы, но не в рабочие.
6. `cookie-banner.client.tsx`: атрибут `data-cookie-strip` на внешнем блоке. Пока полоса открыта, кнопка ждёт.
7. `npm run build:parts-map`.

Вместе с этим правятся два README, где было сказано, что своего скрипта на страницах нет. Предлагаю внести инструмент в сам нативный шаблон, а в инструкцию добавить один шаг: «напиши `ask.json` для своего стартера». **Я**

## 5. Правила, которые легко нарушить

- **Логотипа Google нет нигде**, только слово. Правила бренда Google разрешают слово и ссылку, а логотип в рекламе бизнеса нет.
- **Об ответе ничего не обещать.** Под кнопкой стоит «Google writes it, not Fractera». Ни «Google подтвердит», ни пересказа ответа.
- **Робот никогда не открывает `google.com/search`**: это закрыто в robots.txt Google. Проверка обрывает такой переход и читает только адрес.
- `udm=50` в адресе открывает именно ответы ИИ. Этот параметр Google может поменять, тогда правится одна строка в `google.ts`.
- Язык один, английский, как и весь сайт нативного стартера. **Р**
- Кнопки нет на первом экране длинной страницы, над самой секцией и рядом с полосой внизу. Над подвалом она поднимается вместе с его краем, а когда подвал занял больше 60 % окна, уходит.
- На телефоне ровный фон и никакого движения. **Р**
- Каждый класс в CSS написан дважды (`.go.go`). Секция стоит внутри страниц со своими правилами для `h2` и `a`, а рабочая сборка склеивает файлы стилей в другом порядке, чем предпросмотр.

## 6. Как проверить

Приложение В — готовый скрипт: `node check-ask-google.mjs <адрес сайта> <папка для снимков> /глава,/privacy`. Он нажимает всё как человек, на телефоне (390) и на компьютере (1440). Снимки всё равно надо посмотреть глазами: на почте скрипт был зелёным, а тень поля вылезала из секции серым пятном на бумагу.

Результат на живом сайте почты, 30 декабря 2026 года: главная, глава и юридическая страница, телефон и компьютер, все шесть проходов без единой ошибки. Снимки я посмотрел.

## 7. Чего я не знаю

- Что именно Google ответит о конкретном стартере. Новый сайт он может ещё не знать, тогда ответ будет общим. Это ещё одна причина ничего не обещать.
- Открывается ли AI Mode в каждой стране. Там, где его нет, Google решает сам, что показать.
- Возвращение на вкладку проверено событием, данным вручную: браузер без окна вкладок не прячет.

## Приложение А. Код

### `components/ask-google/google.ts`

```ts
// WHERE THE QUESTION GOES: a visitor's question, with the starter's own opening line before it, as a plain link to Google's AI Mode (`udm=50`). No request of ours, no key, no token: the visitor's browser opens Google.
// Google's brand rules allow a link and the plain word «Google»; its logo in a business's marketing they do not, so no logo stands here.
export const MAX = 300
export const googleHref = (prefix: string, question: string) => `https://www.google.com/search?${new URLSearchParams({ udm: "50", q: `${prefix} ${question.trim().slice(0, MAX)}` })}`

/** The form tells the corner that the visitor has left for Google with this question. */
export const LEFT = "ask-google-left"

/** The words of one starter. `prefix` is the opening line that goes to Google before the question, `label` its short form in the box, `back` the window that meets a visitor who has returned, `start` where its button leads. */
export type AskWords = {
  title: string; sub: string; label: string; prefix: string; items: string[]; own: string; go: string; foot: string; corner: string; close: string
  back: { title: string; text: string; get: string; own: string }
  start: string
}
```

### `components/ask-google/ask-section.tsx`

```tsx
// @local — the section «Don't take our word for it. Ask Google» of the front page, after the questions and before «Read next». It promises nothing about the answer. It is in the HTML and its first question works without JavaScript.
import { H2 } from "@/components/ui/typography"
import { AskForm } from "./ask-form.client"
import { AskTitle } from "./ask-title"
import type { AskWords } from "./google"
import s from "./ask-google.module.css"

export function AskSection({ w }: { w: AskWords }) {
  return (
    <section data-block="ag001" id="ask" className={s.sec}>
      <H2 data-block="ag003" className={s.title}><AskTitle text={w.title} /></H2>
      <p data-block="ag004" className={s.sub}>{w.sub}</p>
      <AskForm w={w} start={w.items[0] ?? ""} />
    </section>
  )
}
```

### `components/ask-google/ask-title.tsx`

```tsx
// @local — the heading of «Ask Google»: a line breaks between its two sentences first, and only then inside one.
import { Fragment } from "react"
import s from "./ask-google.module.css"

export function AskTitle({ text }: { text: string }) {
  return text.split(/(?<=\.) /).map((part, i) => <Fragment key={part}>{i > 0 && " "}<span data-block="ag005" className={s.part}>{part}</span></Fragment>)
}
```

### `components/ask-google/ask-form.client.tsx`

```tsx
"use client"
// @local — the question box of «Ask Google»: the visitor picks or writes a question, a plain link takes it to Google's AI Mode with the starter's opening line before it.
// The key is a link from the first paint, so the first question goes out without JavaScript too. Used by the section and by the window of the corner button.
import { useEffect, useId, useRef, useState } from "react"
import { ArrowUpRight } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import { type AskWords, googleHref, LEFT, MAX } from "./google"
import s from "./ask-google.module.css"

/** `start` — the question the box opens with; an empty one puts the cursor into the field. */
export function AskForm({ w, start }: { w: AskWords; start: string }) {
  const [question, setQuestion] = useState(start)
  const field = useRef<HTMLTextAreaElement>(null)
  const go = useRef<HTMLAnchorElement>(null)
  const id = useId()
  useEffect(() => { if (!start) field.current?.focus() }, [start])

  return (
    <div data-block="ag010" className={s.form}>
      <div data-block="ag011" className={s.box}>
        <div data-block="ag012" className={s.ask}>
          <Label data-block="ag013" htmlFor={id} className={s.label}>{w.label}</Label>
          <Textarea
            id={id} ref={field} rows={1} maxLength={MAX} value={question} placeholder={w.own} className={s.field} enterKeyHint="go"
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => {
              // the Enter that picks a character of an input method (Chinese) is not a press of the key
              if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return
              e.preventDefault()
              go.current?.click()
            }}
          />
        </div>
      </div>
      <ul data-block="ag014" className={s.chips}>
        {w.items.map((item) => (
          <li data-block="ag015" key={item}>
            <Button type="button" variant="bare" size="bare" className={s.chip} aria-pressed={item === question} onClick={() => setQuestion(item)}>{item}</Button>
          </li>
        ))}
      </ul>
      <a
        data-block="ag016" ref={go} href={googleHref(w.prefix, question)} target="_blank" rel="noopener noreferrer nofollow" className={cn(buttonVariants({ variant: "bare", size: "bare" }), s.go)}
        onClick={(e) => {
          if (question.trim()) window.dispatchEvent(new CustomEvent(LEFT, { detail: question.trim() }))
          else { e.preventDefault(); field.current?.focus() }
        }}
      >
        {w.go}<ArrowUpRight aria-hidden />
      </a>
      <p data-block="ag017" className={s.foot}>{w.foot}</p>
    </div>
  )
}
```

### `components/ask-google/ask-corner.client.tsx`

```tsx
"use client"
// @local — the round AI chat icon in the lower right corner of every public page and its window. The button stands after the first screen (at once on a page shorter than two), never over the section «Ask Google» itself, never beside a
// strip at the bottom (cookies), and it rises above the footer. The window has two faces: the question box, and «is it clearer now?», which meets the visitor once after each question taken to Google. Nothing of it is in the HTML of a page.
import { usePathname } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { ArrowUpRight, X } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet"
import { cn } from "@/lib/utils"
import { AskForm } from "./ask-form.client"
import { AskTitle } from "./ask-title"
import { type AskWords, googleHref, LEFT } from "./google"
import s from "./ask-google.module.css"

const STRIPS = "[data-cookie-strip], [data-bottom-strip]"

export function AskCorner({ w }: { w: AskWords }) {
  const [shown, setShown] = useState(false)
  const [lift, setLift] = useState(0)
  const [open, setOpen] = useState(false)
  const [face, setFace] = useState<"ask" | "own" | "back">("ask")
  const [asked, setAsked] = useState<string[]>([])
  const button = useRef<HTMLButtonElement>(null)
  const path = usePathname()

  useEffect(() => {
    let frame = 0, late = 0
    const look = () => {
      frame = 0
      const box = document.getElementById("ask")?.getBoundingClientRect()
      const over = box !== undefined && box.top < window.innerHeight && box.bottom > 0
      // over the footer it would cover the menu and the languages, so it rises together with the footer's upper edge
      const foot = document.querySelector("footer")?.getBoundingClientRect().top ?? Infinity
      const rise = Math.max(0, Math.round(window.innerHeight - foot))
      setLift(rise)
      const short = document.documentElement.scrollHeight < window.innerHeight * 2
      setShown((short || window.scrollY > window.innerHeight * 0.9) && !over && rise < window.innerHeight * 0.6 && document.querySelector(STRIPS) === null)
    }
    // a strip opens and closes a moment after the scroll or the press that moved it, so there is a second look
    const ask = () => { frame ||= requestAnimationFrame(look); window.clearTimeout(late); late = window.setTimeout(look, 350) }
    const events = ["scroll", "resize", "click"]
    ask()
    events.forEach((e) => window.addEventListener(e, ask, { passive: true }))
    return () => { cancelAnimationFrame(frame); window.clearTimeout(late); events.forEach((e) => window.removeEventListener(e, ask)) }
  }, [path])

  useEffect(() => {
    const met = new Set<string>()
    let gone = ""
    const left = (e: Event) => { gone = (e as CustomEvent<string>).detail }
    const back = () => {
      if (document.visibilityState !== "visible" || !gone) return
      const question = gone
      gone = ""
      if (met.has(question)) return
      met.add(question)
      setAsked([...met])
      setFace("back")
      setOpen(true)
    }
    window.addEventListener(LEFT, left)
    document.addEventListener("visibilitychange", back)
    return () => { window.removeEventListener(LEFT, left); document.removeEventListener("visibilitychange", back) }
  }, [])

  const next = w.items.filter((item) => !asked.includes(item)).slice(-3)
  const isBack = face === "back"
  return (
    <>
      {shown && (
        <TooltipProvider delayDuration={150}>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button type="button" variant="bare" size="bare" data-ask-corner ref={button} className={s.corner} style={{ translate: `0 ${-lift}px` }} aria-label={w.corner} aria-haspopup="dialog" onClick={() => { setFace("ask"); setOpen(true) }}>
                {/* a speech bubble with the sparkle of AI: what people know as «a chat with AI» */}
                <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden>
                  <path fillRule="evenodd" d="M16 3.5C8.5 3.5 2.6 8.500 2.600 14.900c0 3.600 1.900 6.800 4.900 8.900.2 1.600-.4 3.300-1.700 4.700-.4.4-.1 1 .5 1 2.700-.1 5-1 6.700-2.400 1 .2 2 .3 3 .3 7.500 0 13.400-5.600 13.400-12.500S23.500 3.500 16 3.500Zm-1.200 5.300c.8 3.700 2 4.900 5.700 5.700.6.1.6.9 0 1-3.700.8-4.900 2-5.700 5.700-.1.6-.9.6-1 0-.8-3.700-2-4.900-5.700-5.700-.6-.1-.6-.9 0-1 3.700-.8 4.900-2 5.700-5.700.1-.6.9-.6 1 0Zm7.300-.6c.3 1.300.8 1.800 2.100 2.100.4.1.4.6 0 .7-1.300.3-1.800.8-2.100 2.100-.1.4-.6.4-.7 0-.3-1.300-.8-1.800-2.100-2.100-.4-.1-.4-.6 0-.7 1.300-.3 1.800-.8 2.100-2.100.1-.4.6-.4.7 0Z" />
                </svg>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="left" sideOffset={10} className={s.tip}>{w.corner}</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      )}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="bottom" showCloseButton={false} className={s.sheet} data-ask-window={face}
          onOpenAutoFocus={(e) => { e.preventDefault(); (e.currentTarget as HTMLElement).focus() }}
          onCloseAutoFocus={(e) => { e.preventDefault(); button.current?.focus({ preventScroll: true }) }}
        >
          <SheetTitle className={s.sheetTitle}>{isBack ? w.back.title : <AskTitle text={w.title} />}</SheetTitle>
          <SheetDescription className={s.sheetText}>{isBack ? w.back.text : w.sub}</SheetDescription>
          {isBack ? (
            <>
              <ul data-block="ag022" className={s.next}>
                {next.map((item) => (
                  <li data-block="ag023" key={item}>
                    <a data-block="ag024" href={googleHref(w.prefix, item)} target="_blank" rel="noopener noreferrer nofollow" className={s.nextLink} onClick={() => window.dispatchEvent(new CustomEvent(LEFT, { detail: item }))}>
                      {item}<ArrowUpRight aria-hidden />
                    </a>
                  </li>
                ))}
              </ul>
              <a data-block="ag025" data-ask-start href={w.start} className={cn(buttonVariants({ variant: "bare", size: "bare" }), s.go)} onClick={() => setOpen(false)}>{w.back.get}</a>
              <Button type="button" variant="bare" size="bare" className={s.own} onClick={() => setFace("own")}>{w.back.own}</Button>
            </>
          ) : <AskForm key={face} w={w} start={face === "own" ? "" : (w.items[0] ?? "")} />}
          <SheetClose asChild>
            <Button type="button" variant="bare" size="bare" className={s.close} aria-label={w.close}><X aria-hidden /></Button>
          </SheetClose>
        </SheetContent>
      </Sheet>
    </>
  )
}
```

### `components/ask-google/ask-google.module.css`

```css
/* «Ask Google» of a native starter: the section, the round button and the window, as on fractera.ai. The colours live here alone and do not follow the page around them. Every class is written twice: it stands inside pages with rules of their own
   (`.guide h2`, `.guide a`), and the live build glues the files in another order than the preview. A phone gets one flat ground and no motion. */
.sec.sec { overflow: clip; margin-top: 3.5rem; padding: 44px 40px 40px; border-radius: 30px; text-align: center; color: #fff; background: radial-gradient(620px 420px at 50% 46%, #43298f 0, rgb(67 41 143 / 0) 72%), #1c1050; font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; scroll-margin-top: 5rem; }
.title.title { margin: 0; font-family: inherit; font-size: clamp(1.8rem, 4vw, 2.5rem); font-weight: 800; line-height: 1.1; letter-spacing: -0.025em; color: #fff; text-wrap: balance; }
.sub.sub { margin: 14px 0 0; font-size: 17px; font-weight: 600; line-height: 1.42; color: #ffd9a4; text-wrap: balance; }
/* the key lies in the second column of the box on a wide screen and under the questions on a phone and in the window; its order for the keyboard is the same everywhere */
.part.part { display: inline-block; text-wrap: balance; }
.form.form { display: grid; grid-template-columns: minmax(0, 1fr) auto; row-gap: 22px; margin-top: 34px; font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; }
.form.form > * { grid-column: 1 / -1; }
.box.box { display: grid; grid-template-columns: subgrid; grid-row: 1; align-items: center; min-height: 88px; border-radius: 26px; text-align: left; color: #21123f; background: #fffaf0; box-shadow: 0 0 0 1px rgb(255 215 155 / 0.5), 0 0 70px rgb(255 190 110 / 0.22), 0 30px 60px rgb(5 0 30 / 0.45); }
.box.box:focus-within { box-shadow: 0 0 0 3px #ffd9a4, 0 0 70px rgb(255 190 110 / 0.22); }
.ask.ask { display: flex; padding: 14px 0 14px 28px; flex-wrap: wrap; align-items: baseline; gap: 2px 8px; min-width: 0; }
.label.label { display: block; font-size: 19px; font-weight: 600; line-height: 1.35; color: #7a5b2e; }
.field.field { flex: 1 1 16rem; width: auto; min-width: 0; min-height: 0; padding: 0; border: 0; border-radius: 0; font-family: inherit; font-size: 19px; font-weight: 560; line-height: 1.35; color: #21123f; background: transparent; box-shadow: none; outline: none; resize: none; }
.field.field::placeholder { color: #7d7391; opacity: 1; }
.form.form > .go.go { z-index: 1; grid-column: 2; grid-row: 1; align-self: center; margin: 14px 14px 14px 20px; }
.go.go { display: inline-flex; flex: none; align-items: center; justify-content: center; gap: 10px; min-height: 60px; padding: 0 26px; border-radius: 18px; font-family: inherit; font-size: 18px; font-weight: 640; color: #fff; background: #d1203a; text-decoration: none; }
.go.go svg { width: 19px; height: 19px; }
.go.go:focus-visible, .chip.chip:focus-visible, .corner.corner:focus-visible, .own.own:focus-visible, .close.close:focus-visible { outline: 3px solid #ffd9a4; outline-offset: 3px; }
.chips.chips { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; margin: 0; padding: 0; list-style: none; }
.chip.chip { min-height: 44px; padding: 10px 19px; border-radius: 99px; font-family: inherit; font-size: 16px; font-weight: 540; line-height: 1.3; color: #fff; background: rgb(255 255 255 / 0.08); box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.22); }
.chip.chip[aria-pressed="true"] { font-weight: 640; color: #21123f; background: #ffd79b; box-shadow: none; }
.foot.foot { margin: 0; font-size: 15px; line-height: 1.5; color: #cfc6ee; text-align: center; text-wrap: balance; }
/* the round AI chat icon in the corner, one button from red to orange with no ring around it (Roma, 3140); its words stand beside it under a mouse only */
.corner.corner { position: fixed; right: 32px; bottom: 32px; z-index: 25; display: grid; place-items: center; width: 70px; height: 70px; border-radius: 50%; color: #fff; background: linear-gradient(135deg, #cf1537 8%, #ee4423 52%, #ff8f1f 96%); box-shadow: 0 14px 36px rgb(5 0 30 / 0.5); }
.corner.corner svg { width: 38px; height: 38px; }
.tip.tip { padding: 10px 16px; border-radius: 14px; font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; font-size: 15.5px; font-weight: 600; color: #21123f; background: #fffaf0; }
.tip.tip > span { display: none; }
@media (hover: none) { .tip.tip { display: none; } }
/* the window: a sheet from the lower edge */
.sheet.sheet { outline: none; gap: 0; max-height: 92dvh; margin: 0 auto; width: min(760px, 100%); padding: 34px 40px 34px; overflow-y: auto; border: 0; border-radius: 30px 30px 0 0; font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; color: #fff; background: linear-gradient(180deg, #34207a, #1f1157); box-shadow: 0 -1px 0 rgb(255 215 155 / 0.45), 0 -30px 60px rgb(5 0 30 / 0.6); }
.sheetTitle.sheetTitle { padding-right: 48px; font-size: clamp(1.7rem, 4vw, 2.2rem); font-weight: 800; line-height: 1.1; letter-spacing: -0.025em; color: #fff; text-wrap: balance; }
.sheetText.sheetText { margin-top: 12px; font-size: 17px; font-weight: 600; line-height: 1.42; color: #ffd9a4; text-wrap: balance; }
.sheet.sheet .form.form { grid-template-columns: minmax(0, 1fr); row-gap: 16px; margin-top: 20px; }
.sheet.sheet .box.box { display: block; min-height: 0; border-radius: 22px; }
.sheet.sheet .ask.ask { flex-direction: column; align-items: stretch; padding: 16px 18px; }
.sheet.sheet .form.form > .go.go { grid-column: 1; grid-row: auto; align-self: auto; margin: 0; }
.sheet.sheet .label.label { font-size: 14.5px; }
.sheet.sheet .field.field { flex: none; width: 100%; min-height: 54px; }
.sheet.sheet .chips.chips { justify-content: flex-start; gap: 9px; }
.sheet.sheet .chip.chip { font-size: 15px; }
.close.close { position: absolute; top: 18px; right: 18px; display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%; color: #fff; background: rgb(255 255 255 / 0.1); }
.close.close svg { width: 20px; height: 20px; }
.next.next { display: grid; gap: 10px; margin: 20px 0; padding: 0; list-style: none; }
.nextLink.nextLink { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 54px; padding: 12px 18px; border-radius: 18px; font-size: 16.5px; font-weight: 540; line-height: 1.3; color: #fff; background: rgb(255 255 255 / 0.08); box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.22); text-decoration: none; }
.nextLink.nextLink svg { flex: none; width: 18px; height: 18px; color: #ffd9a4; }
.nextLink.nextLink:focus-visible { outline: 3px solid #ffd9a4; outline-offset: 3px; }
.own.own { min-height: 48px; margin-top: 8px; font-family: inherit; font-size: 16px; font-weight: 600; color: #cfc6ee; }
@media (hover: hover) {
  .go.go:hover { background: #e23a52; }
  .corner.corner:hover { filter: brightness(1.08); }
  .chip.chip:hover:not([aria-pressed="true"]), .nextLink.nextLink:hover { background: rgb(255 255 255 / 0.16); }
}
@media (max-width: 68rem) { .sec.sec { background: #1b1150; } .sec.sec .box.box:not(:focus-within) { box-shadow: 0 0 0 1px rgb(255 215 155 / 0.5); } }
@media (max-width: 44rem) {
  .sec.sec { padding: 32px 18px 26px; border-radius: 24px; }
  .form.form { grid-template-columns: minmax(0, 1fr); row-gap: 16px; margin-top: 24px; }
  .box.box { display: block; min-height: 0; border-radius: 22px; }
  .ask.ask { flex-direction: column; align-items: stretch; padding: 16px 18px; }
  .form.form > .go.go { grid-column: 1; grid-row: auto; align-self: auto; margin: 0; }
  .label.label { font-size: 14.5px; }
  .field.field { flex: none; width: 100%; min-height: 54px; }
  .chips.chips { gap: 9px; }
  .chip.chip { padding: 10px 15px; font-size: 15px; }
  .corner.corner { right: 16px; bottom: max(18px, env(safe-area-inset-bottom)); width: 62px; height: 62px; }
  .corner.corner svg { width: 34px; height: 34px; }
  .sheet.sheet { padding: 28px 20px max(24px, env(safe-area-inset-bottom)); }
}
/* nothing moves on a phone, nor where a person asked for less motion */
@media (max-width: 64rem), (prefers-reduced-motion: reduce) { .sheet.sheet, body:has(.sheet.sheet) [data-slot="sheet-overlay"] { animation: none; transition: none; } }
```

### `components/ask-google/ask-google.module.css.d.ts`

```ts
// This project types a css file as empty (`global.d.ts`), so the class names of this one are named here.
declare const css: Record<string, string>
export default css
```

## Приложение Б. Слова почты

### `_data/guide/ask.json`

```json
{
  "title": "Don’t take our word for it. Ask Google",
  "sub": "So that our answer doesn’t look biased, ask Google’s AI about this mail starter.",
  "label": "A question about Fractera Mail:",
  "prefix": "I have a question about Fractera Mail, the AI email agent for Gmail in Telegram, the one you know from the website mail.fractera.ai:",
  "items": [
    "Does the agent read all my emails?",
    "Where is my Gmail password kept?",
    "Can it send a reply without my yes?",
    "What does it really cost?",
    "How is it different from Gemini in Gmail?",
    "Can I set it up without a programmer?"
  ],
  "own": "Write your own question",
  "go": "Ask Google",
  "foot": "The answer opens in a new tab. Google writes it, not Fractera.",
  "corner": "Not clear? Ask Google",
  "close": "Close",
  "back": {
    "title": "Is it clearer now?",
    "text": "If you still have questions, ask again. Google will answer once more.",
    "get": "Got it, get the mail starter",
    "own": "Ask my own question"
  },
  "start": "https://fractera.ai/en/starters/mail"
}
```

## Приложение В. Проверка живого сайта

### `check-ask-google.mjs`

```js
// check-ask-google.mjs <base> <out> [paths] — «Ask Google» of a native starter pressed as a person does, on a phone and on a computer. Google itself is never opened: its requests are cut off.
//   base — the address of the site with no slash at the end; paths — other public pages for the round button, by comma.   Run it from a folder where «playwright» is installed.
import { createRequire } from 'node:module'
import { mkdirSync } from 'node:fs'
const { chromium } = createRequire(`${process.cwd()}/package.json`)('playwright')
const [base, out, more = ''] = process.argv.slice(2); mkdirSync(out, { recursive: true })
const b = await chromium.launch(); let red = 0
// the phone and the computer go side by side, the pages of each one after another: two browsers' work at once is what a small server bears
await Promise.all([[390, 844], [1440, 900]].map(async ([w, h]) => { for (const path of ['/', ...more.split(',').filter(Boolean)]) {
  const phone = w < 900, no = [], bad = [], front = path === '/', ok = (what, v, x = '') => { if (!v) no.push(`${what} ${x}`) }
  const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: phone, hasTouch: phone, deviceScaleFactor: phone ? 2 : 1 }); c.setDefaultTimeout(9000)
  try {
    let last = ''; await c.route(/google\.[a-z]+\//, (r) => { if (r.request().isNavigationRequest()) last = r.request().url(); return r.abort() })
    const p = await c.newPage(), name = `${path.replaceAll('/', '_')}-${w}`, shot = (n) => p.screenshot({ path: `${out}/${name}-${n}.jpg`, type: 'jpeg', quality: 84 }), press = (l) => (phone ? l.tap() : l.click())
    p.on('pageerror', (e) => bad.push('JS ' + e.message.slice(0, 300))); p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) bad.push('C ' + m.text().slice(0, 300)) })
    const pop = async (act) => { last = ''; const [n] = await Promise.all([c.waitForEvent('page', { timeout: 6000 }).catch(() => null), act()]); if (!n) return null; for (let i = 0; i < 20 && !last; i++) await p.waitForTimeout(100); await n.close(); return last ? new URL(last).searchParams : null }
    const html = await (await c.request.get(base + path, { timeout: 110000 })).text()
    ok('the section is in the HTML of the front page alone', html.includes('id="ask"') === front); ok('the button is not in the HTML', !/<button[^>]*data-ask-corner/.test(html))
    await p.goto(base + path, { waitUntil: 'load', timeout: 110000 }); await p.waitForTimeout(1500)
    const corner = p.locator('[data-ask-corner]'), win = p.locator('[data-ask-window]'), strip = p.locator('[data-cookie-strip]'), to = (f) => p.evaluate((f) => scrollTo({ top: (document.documentElement.scrollHeight - innerHeight) * f, behavior: 'instant' }), f)
    const tall = await p.evaluate(() => document.documentElement.scrollHeight / innerHeight), cookies = await strip.count()
    if (tall >= 2) ok('no button on the first screen', !(await corner.count()))
    await p.evaluate(() => { const all = document.documentElement.scrollHeight - innerHeight; scrollTo({ top: Math.min(all, Math.max(all * 0.35, innerHeight * 1.05)), behavior: 'instant' }) }); await p.waitForTimeout(900)
    if (cookies) { ok('the button waits for the cookie strip', !(await corner.count())); await press(strip.locator('button').last()); await p.waitForTimeout(900) }
    ok('the button stands', (await corner.count()) === 1); await shot('1-button')
    const box = await corner.boundingBox(); ok('the button is inside the window', box && box.x >= 8 && box.x + box.width <= w - 8)
    await press(corner); await p.waitForTimeout(700); ok('the window opens', await win.isVisible()); await shot('2-window')
    await p.keyboard.press('Escape'); await p.waitForTimeout(600); ok('Escape closes it', !(await win.count())); ok('the focus is back on the button', await p.evaluate(() => document.activeElement?.hasAttribute('data-ask-corner')))
    await to(1); await p.waitForTimeout(900); await shot('6-foot')
    if (front) {
      const sec = p.locator('#ask'); await sec.evaluate((e) => { const r = e.getBoundingClientRect(); scrollTo({ top: scrollY + r.top - (innerHeight - r.height) / 2, behavior: 'instant' }) }); await p.waitForTimeout(1000)
      ok('no button over the section', !(await corner.count())); await shot('3-section')
      const chips = sec.locator('li button'), field = sec.locator('textarea'), key = sec.locator('a[href*="google"]')
      ok('six questions, the first one chosen', (await chips.count()) === 6 && (await chips.nth(0).getAttribute('aria-pressed')) === 'true'); await press(chips.nth(3)); ok('a question fills the field', (await field.inputValue()) === (await chips.nth(3).textContent()))
      const first = await pop(() => press(key)); ok('it goes to the AI answers of Google', first?.get('udm') === '50' && first.get('q').endsWith(await field.inputValue())); console.log('  goes:', first?.get('q'))
      await field.fill('  '); const n = c.pages().length; await press(key); await p.waitForTimeout(900); ok('an empty field does not leave', c.pages().length === n); ok('and gets the cursor', await field.evaluate((e) => e === document.activeElement))
      await field.fill('a & b? #1'); const own = await pop(() => field.press('Enter')); ok('a question of one\'s own goes by Enter', own?.get('q').endsWith('a & b? #1'))
      // a headless tab never hides, so the event of the return is given by hand
      const back = () => p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await back(); await p.waitForTimeout(900)
      ok('the return is met', (await win.getAttribute('data-ask-window').catch(() => '')) === 'back'); await shot('4-return')
      ok('three more questions', (await win.locator('a[href*="google"]').count()) === 3); ok('the way to the starter', /^https?:|^\//.test((await win.locator('[data-ask-start]').getAttribute('href')) ?? ''))
      await press(win.locator('button').first()); await p.waitForTimeout(600); ok('the form for an own question, empty, with the cursor', await win.locator('textarea').evaluate((e) => e.value === '' && e === document.activeElement)); await shot('5-own')
      await press(win.locator('button').last()); await p.waitForTimeout(700); ok('the cross closes it', !(await win.count())); await back(); await p.waitForTimeout(500); ok('one question is met once', !(await win.count()))
    }
    ok('nothing scrolls sideways', (await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0)
  } catch (e) { no.push('FAILED ' + e.message.split('\n')[0]) }
  if (no.length || bad.length) red = 1
  console.log(`${path} ${w}`, no.length ? 'NO: ' + no.join(' ; ') : 'ALL OK', [...new Set(bad)].join(' | ') || 'no errors'); await c.close()
} }))
await b.close(); process.exit(red)
```
