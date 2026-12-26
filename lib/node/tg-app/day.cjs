'use strict'
// THE DAY THEME ONLY ON A PAGE THE CORE DRAWS FOR TELEGRAM (core step 1004; Roma, the owner of Fractera, 2026-12-23: «Не нужно использовать
// ночную тему … переключение на ночную тему текущий версии давай уберём вообще»). Telegram hands its own colours to a Mini App in the
// address (`tgWebAppThemeParams`), and a phone in the night hands dark ones. They are taken only when every surface they name is light; else
// the page keeps the day colours it was born with. Telegram's frame — its header, the ground it shows while the page loads — takes the
// page's own colour, so no dark bar stands over a light page. One script for every such page (the Pult, a native's page and its windows,
// the key form): the third copy of these lines is where the night came back from. It needs the page's `h` (the launch parameters) and
// `post`. Plain script text, no template literals. Guard: `check:day-theme`.
const DAY = "function tgDay(t){return !!t&&typeof t.bg_color==='string'&&['bg_color','secondary_bg_color','section_bg_color'].every(function(k){" +
  "if(t[k]===undefined)return true;var x=/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(t[k]);" +
  "return !!x&&(parseInt(x[1],16)*299+parseInt(x[2],16)*587+parseInt(x[3],16)*114)/1000>=128})}"
const FRAME = "try{var tgBg=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();if(/^#[0-9a-f]{3}$/i.test(tgBg))tgBg='#'+tgBg[1]+tgBg[1]+tgBg[2]+tgBg[2]+tgBg[3]+tgBg[3];" +
  "if(/^#[0-9a-f]{6}$/i.test(tgBg)){post('web_app_set_header_color',{color:tgBg});post('web_app_set_background_color',{color:tgBg})}}catch(e){}"

/** The colours a page takes from Telegram's day: `{ bg_color: '--bg', … }`; `card` — no section colour named, the page's own ground is the card's. */
function theme(map, { card = false } = {}) {
  return DAY + "try{var th=JSON.parse(h.get('tgWebAppThemeParams')||'{}');if(tgDay(th)){var r=document.documentElement.style,m=" + JSON.stringify(map) +
    ";for(var k in m)if(th[k])r.setProperty(m[k],th[k])" + (card ? ";if(!th.section_bg_color)r.setProperty('--card',th.bg_color)" : '') + '}}catch(e){}' + FRAME
}

const APP = { secondary_bg_color: '--bg', text_color: '--fg', hint_color: '--hint', button_color: '--btn', button_text_color: '--btnfg', section_bg_color: '--card', link_color: '--link', destructive_text_color: '--warn' }
const FORM = { bg_color: '--bg', text_color: '--fg', hint_color: '--hint', button_color: '--btn', button_text_color: '--btnfg', secondary_bg_color: '--field' }

module.exports = {
  /** The Pult and a native's own page. */
  APP: theme(APP, { card: true }),
  /** A window of its own: the same colours, the card's as Telegram names it. */
  WINDOW: theme(APP),
  /** A page with a line of text and nothing else. */
  PLAIN: theme({ secondary_bg_color: '--bg', text_color: '--fg', hint_color: '--hint' }),
  /** The form of a key. */
  FORM: theme(FORM),
}
