'use strict'
// TELEGRAM'S «НАЗАД» ON A PAGE THE CORE DRAWS FOR A WEBVIEW (node step 928). Roma, 2026-12-08, Telegram 4516: «очень многие окна имеют такую
// же кнопку влево которая должна возвращать предыдущую вкладку которая не работает … решить её можно только при помощи полного выключения
// Telegram». Telegram keeps the back button across a whole-document navigation inside the WebView, so a page opened from a Mini App screen
// (an element's «Ключи», its «Войти в Claude») inherits a VISIBLE button with nobody listening. Every such page includes this script: it
// shows the button, and a press goes back to the screen that opened it, or closes the Mini App when this page was the first one.
// It needs the page's `post(type, data)` (the same three-way postEvent every core page has); a page that must let go of something first
// (the key form drops its quiet request, 929) sets `window.tgBeforeBack`. Plain script text, no template literals.
const SCRIPT = "var tgCanBack=history.length>1;post('web_app_setup_back_button',{is_visible:true});" +
  "function tgOnEvent(t){if(t==='back_button_pressed'){post('web_app_setup_back_button',{is_visible:false});if(typeof window.tgBeforeBack==='function'){try{window.tgBeforeBack()}catch(x){}}if(tgCanBack)history.back();else post('web_app_close')}}" +
  "window.Telegram=window.Telegram||{};window.Telegram.WebView=window.Telegram.WebView||{};window.Telegram.WebView.receiveEvent=tgOnEvent;" +
  "window.TelegramGameProxy={receiveEvent:tgOnEvent};window.TelegramGameProxy_receiveEvent=tgOnEvent;" +
  "window.addEventListener('message',function(ev){try{var m=typeof ev.data==='string'?JSON.parse(ev.data):null;if(m&&m.eventType)tgOnEvent(m.eventType,m.eventData)}catch(x){}});"

// A Mini App's FIRST page (a native's own page): the button hidden — Telegram's «×» closes it; a press that still arrives closes too.
const HOME = "post('web_app_setup_back_button',{is_visible:false});"

module.exports = { SCRIPT, HOME }
