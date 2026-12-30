# noiseless: guide for agents

npm package `noiseless`, repository BTreeMap/ui: React parts and one stylesheet. Used by Lynx, Serval, Eider and Nuthatch, open to anyone. README.md = what it has. docs/design.md = how screen is built with it; read it before touching a part. This file = why, and how to change it.

## Principles

Rules below follow from these. Case without rule: derive it.

1. Person looks at screen in middle of other work. Each word, movement, color and choice costs attention: it has a reason, or it goes. Same cost for who builds with it: each name, prop and class.
2. App builds on what it sees here: names, props, classes, look, timing. Change of any = same edit in every app, and nobody else's app can be asked. Worth it only when gain is larger.
3. Published version is permanent, and merge publishes. npm takes nothing back, nobody is asked. So check comes before merge, and must be able to fail.
4. Two apps need it = part here. One app needs it = part of that app.

## Words

Kit has its own words, each with one meaning. New part gets word that fits them, never one borrowed from React or another kit. Word taken = find other word. Name ends with what thing is: `IconButton`, `CopyMenuItem`.

- Mark = small picture that stands for something: `Tile` thing, `Avatar` person, `Patches` content, `Emblem` app. Prop that takes one = `mark`.
- Tone = color made from a string. Nothing else.
- Kind = which sort of button or note.
- Source, question, answer = between screen and server. Answer is waiting, old, failed or fresh. `ahead` = read before screen asks, `again` = read once more, `speculate` = read on guess that link will be pressed.
- Item = entry of menu. Row = entry of list. Line = things side by side. Rule = thin stroke.
- By = user who made it.

## Code

- One part, one file. Class has name of its part: `.in-place` for `InPlace`. Look = kit.css only, no inline style: strict content policy forbids it.
- Rule with `:has()` that ends in `*` = Chromium computes styles of everything near it again, at each change: one key in a long text took seconds. End in class or tag, or rule rows out: `:not(li)`. `behavior.test.ts` counts styles.
- `src/index.ts` = whole public surface. Name not in it may change any time.
- `/** */` on public name = text for people, editors show it: plain sentences. `//` = for agents: reason code cannot show, one line, caveman.
- `times.ts` = rules for answers. `times.test.ts` walks every state they can reach, and breaks them one at a time. New rule = new broken version there.
- `tone-cases.json` = fixed. Other result = every user and thing in other colors, in every app.
- No dependency at run time. `react`, `lucide-react` come from app, so app has one copy.

## Check

```bash
npm ci
npm run verify   # lint, types, unit tests, build: what CI runs
npm run e2e      # specimen in real Chrome; CHROME=/path/to/chrome for another one
npm run dev      # specimen: every part, light and dark side by side
npm pack         # try it in an app: npm install ../ui/noiseless-*.tgz
```

- `specimen/` = page with every part on a server in memory, which can be slow or fail. New part or state goes there, else nobody sees it. Look at it in both themes, at 390 px and wide.
- `specimen/behavior.test.ts` = design rules of README, and what keys and pointers do. Clock belongs to test: never wait for time.
- README pictures = two phone screens (390x660 at 2x) side by side, rounded, transparent around, WebP quality 80. Look changed = new pictures, same PR.

## Version

- Merge publishes version in `package.json`, if npm does not have it. Same version = nothing published.
- npm scans each version before it shows it: `npm view` finds it only some minutes after job is green.
- Raise it in PR that should reach apps: `npm version patch --no-git-tag-version`.
- 0.0.x = free: anything may change. From 0.1.0 on, change that app must follow (name, prop, class) = `minor`, else `patch`.
- No tags, no GitHub releases: npm is only place. Provenance on npm names commit of each version.
- `ci.yml` keeps its name and its publish job: npm trusts exactly that. No token exists, none works.
- Job that runs code of packages has no right to publish. Job that publishes runs no code from here.

## Commits

Work in MooseAgent/ui, reaches BTreeMap/ui by PR.

Conventional Commits. Imperative, capitalized subject, 70 characters max. Body wrapped at 72, says why. Small commits, each one builds. End every commit with:

```text
Co-authored-by: Joe Fang <25814618+MinecraftFuns@users.noreply.github.com>
Co-Authored-By: Claude <noreply@anthropic.com>
```

No tool, session or tracking links in commit messages.
