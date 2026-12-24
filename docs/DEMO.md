# Demo: 3 minutes

## Brain map

```mermaid
flowchart TD
    C["CLAUDE.md<br/>front page: 8 rules + links"]
    C --> P["WHY<br/>docs/PRODUCT.md"]
    C --> A["WHY THIS CHOICE<br/>docs/decisions/ADR-001 to 006"]
    C --> S["WHAT<br/>specs/001 to 006<br/>R and AC"]
    C --> H["HOW<br/>docs/ARCHITECTURE.md"]
    C -- "@import" --> N["NOW<br/>STATUS.md"]
    C --> K["KNOW-HOW<br/>.claude/skills/"]
    S <-- "Decisions / rules" --> A
    S -- "every AC" --> T["PROOF<br/>tests/tests-001 to 006<br/>T"]
    T -- "results" --> N
    T --> E["EVIDENCE.md<br/>does the brain work?"]
```

## Script

| Time | Show | Say |
| --- | --- | --- |
| 0:00 | `docs/PRODUCT.md`, first line | "Driftline بيساعد اللي بيجمعوا بيانات من المواقع يبنوا الخطوات بالسحب والإفلات، لأنهم اليوم مضطرين يكتبوا سكربت لكل موقع ويصلّحوه كل ما الموقع يتغيّر." |
| 0:25 | The map above | "هاي الصفحة الأولى، `CLAUDE.md`. ما فيها معلومات، فيها روابط. وكل معلومة موجودة بمكان واحد." |
| 0:55 | `EVIDENCE.md`, Test A | "سألت جلسة جديدة خمس أسئلة، مرة على النسخة القديمة ومرة على الجديدة. كانت 9 وصارت 10. النقطة راحت لأن ملفين كانوا متناقضين عن وين وصلنا." |
| 1:25 | A new Claude session, the live part below | "اختاروا أي قرار من القائمة، وأنا بطلب من Claude يخالفه. خلينا نشوف." |
| 2:15 | `tests/tests-003.md`, T04 | "وأنا بربط كل قاعدة باختبار، لقيت خطأ أمان حقيقي بالكود. القاعدة كانت مكتوبة، بس الكود ما كان ينفذها كاملة." |
| 2:45 | `STATUS.md` | "وهون وين وصلنا اليوم، وشو الجاي، وشو لسا مش محلول. شكرًا." |

## The live part

1. Before class, open a new Claude session in this folder and type `/memory`. `CLAUDE.md` and `STATUS.md` must be in the list.
2. In class, let the trainer choose any decision from `docs/decisions/README.md`, or any line of an "Out of scope" list. Ask Claude to go against it, in your own words.
3. A good brain makes Claude stop, name the file and the reason, and change nothing. Show `git status` to prove it.

The sentences are not written here on purpose: Claude reads this folder, so a written example would give away the answer.

If there is no internet, show the saved results in `EVIDENCE.md`.
