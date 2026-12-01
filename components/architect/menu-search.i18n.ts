// СЛОВА ПОИСКА МЕНЮ АРХИТЕКТОРА (722-3, 722-4). `en` основа, `ru` перевод; выбирает сервер и передаёт островку пропсом.
export type MenuSearchWords = {
  open: string
  placeholder: string
  find: string
  ai: string
  found: string
  none: string
  clear: string
  failed: string
  /** 722-4: окно «ИИ». */
  aiTitle: string
  aiLead: string
  aiPlaceholder: string
  aiFind: string
  aiNone: string
  aiNoVectors: string
  whySkill: string
  whyArea: string
  whyName: string
  whyDescription: string
  byModel: string
  byVectors: string
  /** 722-8: окно из готовых частей. */
  aiSearching: string
  aiNoneHint: string
  voiceKey: string
  /** 888-3: без ключа ищут векторы; ключ не принят — строка со ссылкой на ключ. */
  aiNoKey: string
  aiBadKey: string
  aiKeyAdd: string
  aiKeyRenew: string
  /** 729: «←» узкой шапки. */
  close: string
}

const DICT: Record<"en" | "ru", MenuSearchWords> = {
  en: { open: "Search elements", placeholder: "Element name", find: "Find", ai: "AI", found: "Found: {n}", none: "No element with this name", clear: "Clear", failed: "The search did not answer — try again", aiTitle: "Find by meaning", aiLead: "Tell me which component you are looking for", aiPlaceholder: "For example: do we have something that helps to make clips?", aiFind: "Search", aiNone: "Nothing in this node is close by meaning", aiNoVectors: "The search by meaning is not available now — the node's vectors do not answer", whySkill: "does it now", whyArea: "it is its field", whyName: "the name matches", whyDescription: "close by its description", byModel: "Chosen by the OpenAI model", byVectors: "Found by the node's vectors — the model did not answer", aiSearching: "Searching…", aiNoneHint: "Say what the element should do, in other words — or create a new one from the menu.", voiceKey: "Add the OpenAI key for voice", close: "Close the search", aiNoKey: "Search by the node's vectors — with an OpenAI key it understands better.", aiBadKey: "OpenAI did not accept the key — found by the node's vectors.", aiKeyAdd: "Add the key", aiKeyRenew: "Renew the key" },
  ru: { open: "Поиск элементов", placeholder: "Название элемента", find: "Найти", ai: "ИИ", found: "Найдено: {n}", none: "Элемента с таким названием нет", clear: "Очистить", failed: "Поиск не ответил — попробуйте ещё раз", aiTitle: "Поиск по смыслу", aiLead: "Расскажите, какой компонент вы ищете", aiPlaceholder: "Например: есть у нас что-то, что помогает создавать клипы?", aiFind: "Искать", aiNone: "Ничего похожего по смыслу в узле нет", aiNoVectors: "Поиск по смыслу сейчас недоступен — векторы узла не отвечают", whySkill: "умеет это сейчас", whyArea: "это его область", whyName: "совпало название", whyDescription: "похоже по описанию", byModel: "Подобрала модель OpenAI", byVectors: "Подобрано векторами узла — модель не ответила", aiSearching: "Ищу…", aiNoneHint: "Скажите другими словами, что элемент должен делать, — или создайте новый из меню.", voiceKey: "Добавить ключ OpenAI для голоса", close: "Закрыть поиск", aiNoKey: "Поиск по векторам узла — с ключом OpenAI он понимает точнее.", aiBadKey: "OpenAI не принял ключ — подобрано векторами узла.", aiKeyAdd: "Добавить ключ", aiKeyRenew: "Обновить ключ" },
}

export function menuSearchWords(lang: string): MenuSearchWords {
  return DICT[lang === "ru" ? "ru" : "en"]
}
