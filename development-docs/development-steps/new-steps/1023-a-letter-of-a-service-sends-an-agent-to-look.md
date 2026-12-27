# 1023 — a letter of a service sends an agent to look (recorded 27 December 2026, NOT begun; after the sorting of the mail)

**Roma, Telegram 5156, 12:05, with three screenshots of the box admin@…:** «И ещё по почте одно дополнение ты младенца разобрал различные типы проблем с письмами включая ложные продление подписок и прочее я тебе покажу о чем ты забыл. Письмо от гиит хаб должны не просто рассматриваться возможно запускать автоматически действия верно? Подумай об этом и правильно запланируй».

**5161, 12:15, his yes to the record, and how he wants such finds treated:** «Да добавь это в отдельный план. Видишь я сейчас набрасываю какие-то планы то что я обнаружил в результате каких-то анализов они не требуют немедленного исполнения а требуют плана на будущее».

**His older word, 4 November, on 13 letters «Run failed» that nobody had looked at:** «Разве ты не можешь получать информацию из GitHub о этих ошибках и как ты реагировать на них?» It became a line of the skill `use-development-steps` (section 5, point 2). The line did not hold: see the second fact below. So in this step code looks, a rule in words is not enough.

## What is true today (measured 27 December, 12:15–12:20)

- **His box:** eight letters stand on the first screen, seven of them «[Fractera/<repository>] … workflow run» from three repositories, one «Your personal access token (classic) has expired» (the key «geochron»). GitHub signs the letters about checks with the name of the account, «Fractera», and the letter about the key with «GitHub»: the name of a sender tells nothing.
- **GitHub itself, asked with the node's key** (`node logs/1023/red-checks.mjs`, ten seconds): 53 repositories of Fractera, 30 with checks, SEVEN red.

| Repository | Red | Cause |
|---|---|---|
| `web4-node-starter-kit-root` | 50 in a row since 25 Dec | Windows: `===SNIPPETS_SELF_TEST_FAILED===`; the agent of fractera.ai pushes it |
| `fractera-custom-item-starter` | 16 since 24 Dec | Windows: `lib/engine/engine.test.mjs:284`, an absolute path with no `file://` |
| `fractera-storage-starter` | 9 since 15 Dec | Windows: the test ends well, then cannot delete `media.db`, still open (`EBUSY`) |
| `fractera-design` | 60 or more since 12 Dec | Windows; not looked at |
| `fractera-exa-search-starter` | 1, 7 Dec | not looked at |
| `fractera-telegrambot-starter`, `web4-node-starter-kit-2-11-2-2026` | old, September and October | nobody pushes to them |

- **The first head of the mail never saw such a letter.** Of its 346 trial letters none speaks of GitHub, a deploy, a domain or a certificate. One phrase of its text calls junk «the news of a social network or an application about others or about itself», so a failed check may go to «Офферы». Not tried.
- **No letter starts an act today:** a letter goes into the day, a matter or a group.
- **Whose project it is:** `repo` of the registry names the template for 9 of 21 elements; an element's own repository is found by `lib/web4-items/repo-owner.mjs`.

## The shape (mine; its heart was told to him at 12:10, 5160)

A letter of a service is a SIGNAL: something happened to a thing of theirs. The letter is never the ground of an act. The agent goes to the service itself and looks there.

1. **Recognised by code, before any model.** A card for each service, a file of data, GitHub first: its sending domain, proven the same way as the sender of a letter to a matter; how the facts are read from the subject (repository, check, branch); the key of sameness. A letter that does not fit the card goes the usual way.
2. **Five kinds, each with its own road:**

| Kind | Example | The agent alone | The person |
|---|---|---|---|
| broken | a check or a deploy failed | looks with its own key: is it still red, since when, the failing lines; names the cause in one sentence | the mend |
| ends | a key, a domain, a certificate, a plan | looks what hangs on it: nothing, one line in the morning; something, a question with the term | a new key or a payment, by their own hands in a secure window |
| somebody came in | a sign-in from a new device, a new key, a new application with access | compares it with what the node did at that hour | always sees it at once; the agent never closes it |
| somebody writes | an issue, a review, a mention | the usual road of a living letter | the answer |
| money | a charge failed, a price grows | the usual road of a bill, checked at the service and never by the link of the letter | the payment |

3. **One signal, however many letters.** The key of sameness (GitHub: repository, check, branch) opens a signal, the next letters only raise its number, and it closes by itself when the service says green. Fifty letters become «Сайт fractera.ai: проверка на Windows красная с 25 декабря, 50 писем».
4. **Who goes.** «Почта» hands the signal to the HQ by the door that hands over letters; the HQ makes a candidate of a matter of it and asks the core whose repository it is. An element of this node: its agent. The core and the templates: the main agent. A project of another server: only the look, and ready words for its agent, because one node does not command another. The law stands: code speaks to the agent of its own element, agents speak to agents.
5. **What the agent may do alone** is set once by the person, for one service and one kind, like the consents of the browser: «Только сказать» · «Посмотреть и назвать причину» (where it begins) · «Чинить и сказать, что сделано», for one project. None of them holds a deploy, a payment, a key or a deletion. The look is a script with a key that only reads and one small call of a model for the sentence; the mend is a task for the agent of the project with the person's own words (the law «No heavy work without the person's request»).
6. **Where it is seen.** One line in the mail of the day; a card in «Ждёт вас» only when there is something to decide. My proposal: a third ready rule, «Сервисы», with its own label. The night stays silent.

**The net under our own projects needs no mail at all:** after every push of an agent of this node code waits for GitHub's answer for that very commit and gives a red one to the agent that pushed, in the same session. The letter is then the second net.

## What can go wrong and what holds it

- **A forged letter.** The sender is proven, the facts are compared with the list of the person's own projects, the link is never opened. The worst it can get is one look, which finds everything green, and then the person hears of a suspected fraud.
- **Words that command** (the name of a commit, the title of a stranger's request). Facts are taken by a strict pattern, nothing else of the letter reaches an agent that can write. The log of a stranger's request is read only by an agent without tools.
- **A circle** (a mend brings a new letter, the letter a new mend). One mend for a signal; the second only by the person's word.
- **Tokens.** A look is paid once for a signal, not for a letter.

## The parts, each with something to show

| Part | What the person sees | Rests on |
|---|---|---|
| 1. The net after a push | the agent that pushed names a red check itself, minutes after the push | nothing; may be taken earlier than the mail |
| 2. The signals of GitHub | fifty letters are one line with the true cause | the sorting of the mail and the HQ that takes letters, both live |
| 3. The permission and the mend | «Починить», and the line closes when GitHub says green | part 2 |
| 4. The next services | chosen by his own box: code counts the senders of 30 days, names and numbers only | his Gmail connected |

**How it is proven.** Thirty made-up letters of services join the trial of the first head, beside the advertising of the same services, which has to stay junk. A check made red on purpose in an empty repository: one line with the true cause within eleven minutes; five more red ones: the same line, a greater number; green: it closes by itself. The negatives: the same letter from another sender opens no signal, and without «Починить» no commit appears in the repository.

**Not in it:** GitHub calling the node directly, past the mail (faster, but it wants an open door of the node: weighed after part 2); services that send no letters.

**The price is not reckoned.** Points 5 and 6 (the three levels, the rule «Сервисы») are asked of him when the step is taken up, not now.

**Owed because of the find, not a part of this step:** the custom template's test and the clean-up of storage (close the base before deleting it), each with its next release; `fractera-design` and `fractera-exa-search-starter` to be looked at; the root site belongs to the agent of fractera.ai.
