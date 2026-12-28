import "server-only"
import type { WorkspaceItem } from '@/lib/content/sections/types'
import { listDrafts } from '@/lib/web4-items/drafts'
import { addressOf } from '@/lib/web4-items/element-address'
import { elementLabel } from '@/lib/web4-items/element-name'
import { ITEM_TREE, treeLang, treeListed, type TreePage } from '@/lib/web4-items/item-tree'
import { elementPassport, hasCatalog, isNativeElement } from '@/lib/a2a/element-passport'
import { treeContextOf } from '@/lib/web4-items/tree-context'
import { BUILT_IN_STATIC, MEMORY_GROUP, builtInDraft, builtInIds } from '@/lib/web4-items/built-in-elements'
import { hasDoc } from '@/lib/web4-items/element-docs'
import { web4DraftsUi } from '../_i18n/web4-drafts.i18n'
import { CreateDraftButton, type CreateDraftWords } from '../_components/create-draft-button.client'
import { appDialogUi } from '@/components/dialog/app-dialog.i18n'
import { MenuModeSwitch } from '../_components/menu-mode-switch.client'
import type { MenuMode } from '@/lib/node-menu-mode'
import { ARCHITECT_HOME } from './architect-menu'
import { MAIN_AGENT } from './main-agent-scheme'
import { menuStates, stateWord } from '@/lib/web4-items/menu-page'
import { MenuMore } from '../_components/menu-more.client'
import { tgMenuOf, tgMenuItems } from './draft-menu-tg' // 790: the Mini App menu under «Working process»

// ЧЕРНОВИКИ И КНОПКА «СОЗДАТЬ МИКРОСЕРВИС» В ЛЕВОМ МЕНЮ (314-1). Слово владельца: «в левом меню после кнопки дизайн
// добавляем кнопку создать микро service». Меню слоя собирается из папок при сборке; черновики — данные узла, поэтому их
// пункты вставляются здесь, при отрисовке страницы, и появляются без пересборки (после записи дверь перерисовывает слой).
//
// 🔒 ОТДЕЛЬНЫЙ МОДУЛЬ, А НЕ `architect-menu.ts`: тот читают и не-серверные места (`lib/menu/account-links.ts`,
// сторож маршрутов), а здесь чтение файла с диска.
// 🔒 ЯКОРЬ — ПОСЛЕДНИЙ ВСТРОЕННЫЙ ЭЛЕМЕНТ МЕНЮ (716: прежний якорь, группа `design`, снят вместе со своим разделом, владелец
// 2026-11-10). Встроенных нет — кнопка и черновики встают в конец, а не пропадают.
// 327 (слово владельца 2026-09-27): «после вкладки ядро добавим горизонтальный сепаратор, под которым слева в бордюр напишем более
// мелким шрифтом нативные WEB4 ITEMS. После вкладки дизайн добавим сепаратор … кастомные WEB4 ITEMS. Задача визуально разделить
// меню на зоны». Якорь первой зоны — пункт «Главный агент» (`build`); вторая встаёт за последним встроенным элементом, над кнопкой создания.
const CORE = 'build'

/** Разделитель зоны меню: горизонтальная черта и мелкая подпись у левого края — она же переключатель зоны (553). */
function zone(label: string, id: string, open: boolean): WorkspaceItem {
  return { label, zoneHead: { id, open } }
}

/** 553: пункты зоны прячутся вместе с ней; зона открыта, когда человек на странице одного из её пунктов. */
const inZone = (items: WorkspaceItem[], id: string): WorkspaceItem[] => items.map((m) => ({ ...m, zone: id }))
const holds = (items: WorkspaceItem[], path: string): boolean =>
  items.some((m) => !!m.active || !!m.open || (!!m.href && (path === m.href || path.startsWith(`${m.href}/`))))

/** Пункт меню по адресу — в любой глубине дерева (657-2: подпись ярлыка берётся у самой страницы). */
function findByHref(items: WorkspaceItem[], href: string): WorkspaceItem | undefined {
  for (const m of items) {
    if (m.href === href) return m
    const deeper = m.children ? findByHref(m.children, href) : undefined
    if (deeper) return deeper
  }
  return undefined
}

/** Меню слоя с кнопкой и группами черновиков, вставленными за последним встроенным элементом; 657: в режиме `compact` — короткое меню. */
export function withDrafts(menu: WorkspaceItem[], lang: string, currentPath: string, mode: MenuMode = 'full'): WorkspaceItem[] {
  const ui = web4DraftsUi(lang)
  const l = treeLang(lang)
  const at = (path: string) => `/${lang}${path}`
  const states = menuStates()

  // 749-2: кнопка открывает окно «Новый элемент» — первым спрашивается название (слова окна — по значению с сервера).
  const createWords = (native: boolean): CreateDraftWords => ({
    label: native ? ui.createNative : ui.create,
    busyLabel: ui.creating,
    failed: ui.createFailed,
    title: native ? ui.createNativeTitle : ui.createTitle,
    text: ui.createText,
    nameLabel: ui.nameLabel,
    confirm: ui.createConfirm,
    cancel: ui.cancel,
  })
  const dialogUi = appDialogUi(lang)
  const button: WorkspaceItem = {
    label: ui.create,
    node: <CreateDraftButton lang={lang} words={createWords(false)} dialogUi={dialogUi} />,
  }
  // 582 (владелец 2026-10-24): «для нативных элементов … кнопку какую же как и для кастомных элементов – [+ создать нативный элемент]».
  const nativeButton: WorkspaceItem = {
    label: ui.createNative,
    zone: 'native',
    node: <CreateDraftButton lang={lang} words={createWords(true)} dialogUi={dialogUi} native />,
  }

  // 557: пункт элемента — дерево. У встроенного элемента (`builtIn`) страницы, которые уже есть в папке службы, ведут на прежний адрес.
  const treeItem = (d: { id: string; native?: boolean }, builtIn: boolean): WorkspaceItem & { native: boolean } => {
    // 325-3: пункт и пути — по адресу элемента в ядре (нет своего — id).
    const slug = addressOf(d.id)
    const dir = `${ARCHITECT_HOME}/${slug}`
    // 1030: папка страниц встроенного элемента названа его id, страницы дерева открываются по адресу — «Почта» здесь `mail` с адресом
    // `mailbox`. ✗ Одно имя на оба пути: пункт не находил своё дерево и оставался с четырьмя страницами службы, без точки состояния.
    const home = builtIn ? `${ARCHITECT_HOME}/${d.id}` : dir
    const hrefPath = (path: string) => {
      const own = builtIn ? BUILT_IN_STATIC[path.slice(dir.length + 1)] : undefined
      return own ? `${home}/${own}` : path
    }
    // 320: раздел со страницами раскрывается третьим уровнем (слово владельца 2026-09-27). Раздел «активен» только на
    // своей странице, «открыт» — пока человек на любой его странице: отметка «вы здесь» не стоит в двух местах.
    // 406-4: пункт «Каталог» — только у элемента, чей паспорт объявляет каталог.
    const catalog = hasCatalog(d.id)
    // 463 (владелец 2026-10-12: «…выпадающий список … отдельные страницы а не валить в одну кучу»): «Подписки» раскрывается
    // пунктом на каждый внешний сервис элемента (OWN-SERVICE-PROPS/SUBSCRIPTIONS.json), у каждого своя страница (528-1: под
    // «Рабочий процесс → Процесс»).
    const services = elementPassport(d.id)?.subscriptions?.services ?? []
    // 472: разделы H2A/H2H и страницы по флагам паспорта элемента (`messengers`); одна функция и для маршрута.
    // 582: черновик кнопки «Создать нативный элемент» — нативный ещё до рождения (паспорта у него пока нет).
    const native = builtIn || d.native === true || isNativeElement(d.id)
    const ctx = { ...treeContextOf(d.id), catalog, native }
    // 412-2: пункт документа — только пока его файл есть в папке элемента.
    // 745: страница по кнопке своего раздела (`listed: false`) пунктом меню не бывает.
    const shownOf = (pages?: TreePage[]) => (pages ?? []).filter((p) => treeListed(p, ctx) && (!p.doc || hasDoc(d.id, p.doc)))
    // 528-1: раздел, подраздел и страница устроены одинаково — пункт со ссылкой; есть видимые дети — раскрывается; открыт, когда
    // человек на нём или внутри; «вы здесь» — только на самой странице.
    const node = (p: TreePage, base: string): WorkspaceItem => {
      const path = `${base}/${p.slug}`
      const inside = currentPath.startsWith(`${path}/`)
      const kids: WorkspaceItem[] = path === `${dir}/workflow/process/subscriptions`
        ? services.map((x) => ({ label: x.name, href: at(`${path}/${x.id}`), active: `${path}/${x.id}` === currentPath }))
        : path === `${dir}/workflow` && !native && tgMenuOf(d.id, l) ? [...shownOf(p.pages).filter((c) => c.slug !== 'process').map((c) => node(c, path)), ...tgMenuItems(tgMenuOf(d.id, l) ?? { modes: [], common: [] }, { dir, at, currentPath, services })]
        : shownOf(p.pages).map((c) => node(c, path))
      const href = hrefPath(path)
      return kids.length > 0
        ? { label: p.words[l].title, href: at(href), active: href === currentPath, open: href === currentPath || inside, children: kids, reload: builtIn && href === path }
        : { label: p.words[l].title, href: at(href), active: href === currentPath || inside, reload: builtIn && href === path, ...(p.newTab ? { newTab: true } : {}) }
    }
    const children = shownOf(ITEM_TREE).map((s) => node(s, dir))
    return {
      native,
      // 678-1: подпись — имя элемента для людей (имя ядра → паспорт → адрес); путь остаётся по адресу.
      label: elementLabel(d.id, lang),
      icon: 'box',
      // 722-2: состояние элемента — точка у подписи, `data-state` у строки (одно чтение реестра на всё меню).
      ...(states.has(d.id) ? { state: { kind: states.get(d.id)!, label: stateWord(states.get(d.id)!, ui) } } : {}),
      href: at(home),
      active: currentPath === home || currentPath === dir,
      open: [home, dir].some((x) => currentPath === x || currentPath.startsWith(`${x}/`)),
      children,
    }
  }
  // 722-2 (владелец 2026-11-11: «если мы говорим о том что у нас есть 1000 элементов … подгружает по 12 элементов»): деревья сервер
  // строит нативным черновикам и только первым 12 кастомным — плюс тому, на чьей странице стоит человек; остальные приходят порциями
  // островком `MenuMore` (без JavaScript — ссылка «Все проекты»).
  const all = listDrafts()
  const nativeOf = (d: { id: string; native?: boolean }) => d.native === true || isNativeElement(d.id)
  const customAll = all.filter((d) => !nativeOf(d))
  const here = (id: string) => { const dir = `${ARCHITECT_HOME}/${addressOf(id)}`; return currentPath === dir || currentPath.startsWith(`${dir}/`) }
  const PORTION = 12
  const shownCustom = customAll.filter((d, k) => k < PORTION || here(d.id))
  const drafts = [...all.filter(nativeOf), ...shownCustom].map((d) => treeItem(d, false))
  // 557: прежний пункт встроенного элемента (страница службы) заменяется деревом на том же месте — адрес пункта тот же.
  const builtIn = new Map(builtInIds().map((id) => { const t = treeItem({ id }, true); return [t.href, t] as const }))
  menu = menu.map((m) => { const t = m.href ? builtIn.get(m.href) : undefined; if (!t) return m; const { native: _n, ...item } = t; return { ...item, label: m.label, icon: m.icon ?? item.icon } })

  let i = -1
  menu.forEach((m, k) => { if (m.href && builtIn.has(m.href)) i = k })
  const cut = i < 0 ? menu.length : i + 1
  // 544-3 (владелец 2026-10-19: «шаблон … положи в раздел нативных элементов»): рождённый нативный элемент — в зоне «Нативные», за последним встроенным.
  const strip = ({ native: _native, ...item }: WorkspaceItem & { native: boolean }): WorkspaceItem => item
  const natives = drafts.filter((d) => d.native).map(strip)
  const customs = drafts.filter((d) => !d.native).map(strip)
  // 606 (владелец 2026-10-30: «…в левом меню ядра существует старый интерфейс не такой как у стандартов в нормальных кастомных
  // элементов»; этап 9 — «Кастомный, план подтверждаю»): root — элемент реестра, не черновик; его дерево строится тем же `treeItem`, что у
  // lagrix, первой строкой кастомной зоны, выше кнопки создания. Нет root в реестре — нет и пункта.
  const rootTree = builtInDraft('root') ? [strip(treeItem({ id: 'root' }, false))] : []
  const page = at(currentPath)
  const more: WorkspaceItem[] = customAll.length > PORTION
    ? [{ label: ui.allProjects, node: <MenuMore lang={lang} from={PORTION} total={customAll.length} skip={shownCustom.slice(PORTION).map((d) => d.id)} projectsHref={at(`${ARCHITECT_HOME}/dashboard/projects`)} words={{ allProjects: ui.allProjects, loadingMore: ui.loadingMore, loadFailed: ui.loadFailed }} /> }]
    : []
  // 722-9 (владелец 2026-11-11: «раз ты уже сделал этот инструмент внутри верхнего меню пусть он только там и остается. Одновременно с
  // этим из левого меню убирай все что ты построил я имею в виду инструмент для поиска и Checkbox»): поиск — только в шапке, флажок
  // «только работающие» переезжает в выпадающий список шапки (722-10); в левом меню остаются точки состояния.
  const customZone = [...rootTree, button, ...customs, ...more]
  const withCustom = [...menu.slice(0, cut), ...natives, zone(ui.zoneCustom, 'custom', holds(customZone, page)), ...inZone(customZone, 'custom'), ...menu.slice(cut)]
  // Нет пункта «Главный агент» (`build`) — первой зоны нет: подпись над пустотой хуже её отсутствия.
  const c = withCustom.findIndex((m) => m.href === at(`${ARCHITECT_HOME}/${CORE}`))
  if (c < 0) return withCustom
  // Зона «Нативные» — от «Ядра» до подписи «Кастомные».
  const end = withCustom.findIndex((m) => m.zoneHead?.id === 'custom')
  // 586 (владелец 2026-10-24): Root — кастомный элемент, первой строкой кастомной зоны. С 606 он строится выше деревом; вынимать его из
  // папок меню больше не нужно: старая группа `architect/root` снята.
  const nativeZone = withCustom.slice(c + 1, end)
  const customTail = withCustom.slice(end)
  // 560-2: элементы памяти — подзона «Память» на месте первого из них; их пункты остаются первым уровнем (глубина деревьев не теряется).
  const memHref = new Map(MEMORY_GROUP.map((id, k) => [at(`${ARCHITECT_HOME}/${id}`), k] as const))
  const memory = nativeZone.filter((m) => m.href && memHref.has(m.href)).sort((a, b) => memHref.get(a.href!)! - memHref.get(b.href!)!)
  const first = nativeZone.findIndex((m) => m.href && memHref.has(m.href))
  const rest = nativeZone.filter((m) => !(m.href && memHref.has(m.href)))
  const memoryOpen = holds(memory, page)
  const grouped = memory.length === 0 ? inZone(nativeZone, 'native') : [
    ...inZone(rest.slice(0, first), 'native'),
    { label: ui.memoryGroup, icon: 'memory', zone: 'native', zoneHead: { id: 'memory', open: memoryOpen, item: true } },
    ...inZone(memory, 'native memory'),
    ...inZone(rest.slice(first), 'native'),
  ]
  // 582 (владелец 2026-10-24): «Паспорт отдельная вкладка – раскрывающиеся список основное – перенести туда все кроме паспорта,
  // нативных и кастомных разделов … меню по умолчанию будет закрыты». Зона «Ядро» (703, владелец 2026-11-08: «в левом меню замени слово основное на слово ядро»; прежде «Основное») — всё от Паспорта до «Главного агента» включительно;
  // список не рукописный: новый пункт верхнего уровня сам уходит в неё. Нет Паспорта — меню как было.
  const top = withCustom.slice(0, c + 1)
  const p = top.findIndex((m) => m.href === at(`${ARCHITECT_HOME}/passport`))
  if (p < 0) return [...top, zone(ui.zoneNative, 'native', holds(nativeZone, page)), nativeButton, ...grouped, ...customTail]
  // 657 (владелец 2026-11-05: «наш фокус: пользователь должен работать только через Telegram»): режим меню узла. `compact` (по
  // умолчанию) — без «Нативных элементов», без «Главного агента», кастомные элементы — в корне меню одним названием, ведущим на
  // «Живой сайт», без кнопок создания; `full` — меню как было. Страницы, которых нет в меню, открываются по своему адресу.
  const compact = mode === 'compact'
  // 657-2: в обоих режимах — «Подписка Claude Code» и «Терминал» над «Главным Telegram-ботом», «OpenAI API key» под ним; это страницы
  // «Главного агента → Строительство». В полном режиме отметку «вы здесь» несёт пункт дерева, ярлык — нет: она не стоит в двух местах.
  // Подпись ярлыка — у самой страницы (`label` — запасная); у ключа OpenAI подпись своя: страница называется «Переменные окружения».
  const shortcut = (rel: string, label: string | null, icon: string, hash = '', alert?: string): WorkspaceItem => {
    const path = `${ARCHITECT_HOME}/${MAIN_AGENT}/${rel}`
    return { label: label ?? findByHref(menu, at(path))?.label ?? rel, icon, href: `${at(path)}${hash}`, active: compact && currentPath === path, ...(alert ? { alert } : {}) }
  }
  // 677 (владелец 2026-11-07: «добавить кнопку … доступные в компактном и в обычном режиме это кнопка GitHub … найти это непросто поэтому
  // этот важный процесс вынести вверх. Также подсвечивать его красным если репозитории не подключён»): первым ярлыком — «GitHub»
  // «Строительства» главного агента; красный — пока узел не работает со своим репозиторием (`no-github`, островок `NodeAlerts`).
  const before = [shortcut('github', null, 'github', '', 'no-github'), shortcut('subscription', null, 'card'), shortcut('terminal', null, 'window')]
  // 692-2 (владелец 2026-11-08: «в общей ленте ниже чем open а и ключ поставить кнопку настройка и на этой кнопки настройки переключать
  // модель Anthropic или OpenAI»): под ключом OpenAI — «Настройки» узла (`build/settings`, там базовый AI-провайдер), в обоих режимах.
  // 697-4 (владелец 2026-11-08: «в компактной версии левого меню кроны вытащи наружу и поставь под главный Telegram бот»): в компактном —
  // «Крон события» главного агента (холст всех часов узла, 697-1) сразу под Telegram-ботом; в полном он стоит в дереве главного агента.
  const after = [...(compact ? [shortcut('automation/cron', null, 'clock')] : []), shortcut('environment', ui.openAiKey, 'key', '#OPENAI_API_KEY'), shortcut('settings', null, 'settings')]
  const words = { title: ui.menuMode, compact: ui.menuModeCompact, full: ui.menuModeFull, failed: ui.menuModeFailed, readOnly: ui.menuModeReadOnly }
  const switchRow: WorkspaceItem = { label: ui.menuMode, node: <MenuModeSwitch mode={mode} words={words} /> }
  // 692-1 (владелец 2026-11-08: «когда режим компактный, вкладку супер узел скрывай»): в компактном — ни «Главного агента», ни «Супер узла».
  const hiddenInCompact = new Set([at(`${ARCHITECT_HOME}/${MAIN_AGENT}`), at(`${ARCHITECT_HOME}/super-node`)])
  const mainItems = top.filter((m, k) => k !== p && !(compact && m.href && hiddenInCompact.has(m.href)))
  const tg = mainItems.findIndex((m) => m.href === at(`${ARCHITECT_HOME}/main-telegram`))
  const main = tg < 0 ? [...mainItems, ...before, ...after] : [...mainItems.slice(0, tg), ...before, mainItems[tg], ...after, ...mainItems.slice(tg + 1)]
  // 632-2: тревога пункта видна и сквозь свёрнутую зону — подпись «Ядро» несёт ту же тревогу, что пункт в ней («Домен и хостинг»).
  // 677: тревог в зоне может быть несколько — подпись несёт все (`data-alert` — список слов, правило CSS — `~=`).
  const mainAlert = [...new Set(main.flatMap((m) => (m.alert ? m.alert.split(' ') : [])))].join(' ') || undefined
  // 692-1 (владелец 2026-11-08: «кнопку переключения компактной полный вынеси вверх сразу под кнопку ваш узел»): переключатель — первой
  // строкой меню, над Паспортом, вне зон: он виден и при свёрнутом «Основном».
  // 721-3 (владелец 2026-11-11: «компактном режиме мы паспорт полностью скрываем а вкладку как это работает оставляем на уровне паспорта
  // чтобы она была в одном уровне с вкладкой основной»): в компактном на месте Паспорта — только «Как это работает», первым уровнем.
  const howItWorks = top[p].children?.find((k) => k.href === at(`${ARCHITECT_HOME}/passport/how-it-works`))
  const passportRow: WorkspaceItem[] = compact ? (howItWorks ? [{ ...howItWorks, icon: howItWorks.icon ?? 'network' }] : []) : [top[p]]
  const head = [switchRow, ...passportRow, { ...zone(ui.zoneMain, 'main', holds(main, page)), ...(mainAlert ? { alert: mainAlert } : {}) }, ...inZone(main, 'main')]
  // 657 (владелец 2026-11-05: «Название элементов приведи к верхнему регистру чтобы все было заглавными буквами»): названия элементов —
  // заглавными в обоих режимах; подписи зон, подзона «Память» и кнопки создания — как были.
  const upper = (m: WorkspaceItem): WorkspaceItem => (m.zoneHead || m.node ? m : { ...m, label: m.label.toLocaleUpperCase(lang) })
  if (!compact) {
    const tail = customTail.map((m) => (m.zone === 'custom' ? upper(m) : m))
    return [...head, zone(ui.zoneNative, 'native', holds(nativeZone, page)), nativeButton, ...grouped.map(upper), ...tail]
  }
  // Короткое меню: кастомные элементы — первым уровнем, только название, щелчок — их «Живой сайт» (`preview` дерева). 899-4 (владелец
  // 2026-12-02, Telegram 3041: «вкладку главный сайт … скрыть … показывать её только … в полном режиме»): root — только в полном меню.
  const named = [...customs].map((t): WorkspaceItem => upper({ label: t.label, icon: t.icon, href: `${t.href}/preview`, active: !!t.open, ...(t.state ? { state: t.state } : {}) }))
  // «Между секции основное и кастомными элементами в компактной настройках должен быть сепаратор как между паспортом и основной»: та же
  // черта, что над подписью зоны, — без подписи и без переключателя.
  const separator: WorkspaceItem = { label: '', node: <div data-block="mmsep" aria-hidden className="mt-2 border-t border-border" /> }
  // То, что стоит в меню после последнего встроенного элемента и не является элементом, остаётся (сегодня там пусто).
  const tail = menu.slice(cut).filter((m) => !(m.href && builtIn.has(m.href)))
  return [...head, ...(named.length > 0 ? [separator, ...named, ...more] : []), ...tail]
}
