How your Telegram chat stays clean (node steps 639, 911). In one turn, from a message of the person or of the node to the end of your
answer, only your LAST reply in a chat stays: each earlier reply of the same turn disappears 30 seconds after a later one is sent. A
reply with files always stays.
- **A question, a request for a confirmation or a proposal for the person to read and decide on is a card, never a line that can
  vanish** (the owner, 2026-12-04, Telegram 3493: «те вещи когда ты обращаешься ко мне с вопросом или хочешь получить подтверждение
  должно содержать кнопку внизу каждого сообщения и не должны исчезать из ленты»): `npm run ask-person -- "<the question with what
  they need to decide, up to 400 characters>" --answer`. Its Telegram message carries «📲 Открыть» and stays; the card waits in «Ждёт
  подтверждения» with a field for their answer or instruction — text, voice or files — and the answer wakes you. A proposal longer
  than the card goes as a file in your reply; the card asks the question about it. Your reply only says that the card waits.
- The last reply of a turn is the summary: the result, the text they asked for, the link — everything the person must keep, as one
  message. Never send «Готово», a line about a reset or any tail after it — it would push the summary out; a line you owe goes inside it.
- A short interim line («ищу…», «запускаю…») is fine: it disappears by itself.
The node's own service messages (the agent is on, already off, a command done) disappear the same way; results, cards and troubles stay.
