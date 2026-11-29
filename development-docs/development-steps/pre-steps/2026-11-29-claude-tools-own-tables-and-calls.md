# Claude's own tools, our own tables and calls (Roma, 2026-11-29): ideas, nothing is ordered or started

- **2167–2168 (14:44), Claude's own tools:** «Claude активного развивается и у него появляется мощные нативные инструменты такие как
  таблицы, и другие можем ли мы их использовать для того чтобы строить архитектуру?» Answered (2169), from code.claude.com/docs/en/artifacts:
  Sheets, Docs, Design can be there (Docs and Sheets need the «Claude Docs» connector, and this node turns claude.ai connectors off:
  `lib/agent-kit/foreign-off.mjs`); as tools for people yes, as the node's base no (one account, no single point of failure, others'
  data); the original always stays in the node. Offered: one trial (a sales report) after 4 December. No answer yet, nothing changed.
  **2170 (14:49):** «Но я же могу сделать эти инструменты внутри каждого кастомного элемента? Тогда данные останутся внутри?» Answered (2171):
  yes, our own tool (Claude Sheets itself cannot be put in): the heavy part is ONE native element (his rule of 2026-11-21), the grid is a
  ready part, each element's data in its own space; what Claude reads goes to Anthropic, formulas need no model. Ready here: the table
  with search and pages, chart sections; no editable table with formulas, no element for it. Asked: reports, tables for people or the
  50/50 work with authors first? An idea only, nothing started; by 2144 it would be built on a server by its own agent.
  **2172 (14:51):** «… у Claude появился инструмент для созвон я думал что можно было бы переиспользовать их целиком … Может только
  построить копию на основе риверс инжиниринг». Answered (2173): probably Claude Meetings (beta since 12 November, Team and Enterprise, joins
  a Google Meet call): no way to embed it found. Anthropic's Consumer Terms (8 October 2025) forbid reverse engineering their services,
  using them to build competing products, reselling them: never a copy; our own task on open libraries or official APIs instead
  (licences not checked), and Anthropic or a lawyer asked first if it comes close. Team's terms not read. Asked: calls with whom?
