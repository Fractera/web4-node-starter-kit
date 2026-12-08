// Слова уведомлений главного чата (узел, шаг 636-8): значок и название рода события, имя главного агента в шапке.
// 663-3: «load» — правило нагрузки узла (предложение усыпить, усыплённые, тревога у предела).
// 833-4: «account» — an element's agent on a server has no Claude account of its own, its task could not start.
// 894-1: «bot» — the node's bot factory made an element's bot (or could not connect one).
// 894-2: «admin» — a person took a free element by its invitation.
// 933: «battery» — the node's own laptop fell below 20, 10 or 5 % (the core's health watcher, lib/node/battery.cjs).
export type NoticeKind = "reminder" | "memory" | "work" | "load" | "missed" | "account" | "bot" | "admin" | "battery"
export const NOTICE_KINDS: readonly NoticeKind[] = ["reminder", "memory", "work", "load", "missed", "account", "bot", "admin", "battery"]

type NoticeWords = { mark: Record<NoticeKind, string>; title: Record<NoticeKind, string>; main: string }

const MARK: Record<NoticeKind, string> = { reminder: "⏰", memory: "🟢", work: "⚙️", load: "📊", missed: "⚠️", account: "🔑", bot: "🤖", admin: "👤", battery: "🔋" }

const WORDS: Record<"en" | "ru", NoticeWords> = {
  en: { mark: MARK, title: { reminder: "Reminder", memory: "Deep memory", work: "Working process", load: "Node load", missed: "An entry did not run", account: "An agent is not signed in to Claude", bot: "Telegram bot", admin: "Element admin", battery: "Battery" }, main: "Main agent" },
  ru: { mark: MARK, title: { reminder: "Напоминание", memory: "Глубокая память", work: "Рабочий процесс", load: "Нагрузка узла", missed: "Запись не сработала", account: "Агент не вошёл в Claude", bot: "Telegram-бот", admin: "Администратор элемента", battery: "Батарея ноутбука" }, main: "Главный агент" },
}

export const noticeWords = (lang: string): NoticeWords => WORDS[lang === "ru" ? "ru" : "en"]
