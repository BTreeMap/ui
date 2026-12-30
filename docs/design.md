# noiseless: design

noiseless is for small apps that people open in the middle of other work. A word, a movement or a color on the screen costs them attention, so each one needs a reason. This guide explains how to lay out a screen, how it waits, and how it fails.

The package has two layers. `kit.css` is plain CSS in a cascade layer named `noiseless`, so the rules of an app always win. It also works under a content security policy that forbids inline styles. The parts are React components over its classes. They know no router, no server and no app.

## A screen

- One button is `main`. Others have a thin ring, and the rest go into a `Menu`.
- Prefer a mark, a chart or an icon to a sentence.
- Say only what a person does not know. A prompt that was closed needs no message: whoever closed it knows, and the button is still there.
- What the user named is set in a serif, and everything else in the font of the device.
- Color marks a state or tells things apart. Pure black and white belong to the emblem.

Distance shows what belongs together. Three classes keep the distances, so a screen needs no margins of its own.

| Class | What it holds | Distance |
|---|---|---|
| `.page` | The groups of a screen, in a column of at most 648 px | 48 px, or 40 px on a phone |
| `.group` | The things of a group, such as a heading and its list | 16 px |
| `.line` | The parts of one thing, side by side | 8 px |

Words start at the edge of the page or 54 px from it, whether a tile, the icon of a field or the icon of a note stands before them. Two columns a few pixels apart look like a mistake, even to people who cannot say where it is.

`Gate` centers its emblem, name and button by weight. Nothing stands beside words there, because an icon is heavier than it is wide and pulls them to its side.

The other classes that a screen uses are these.

| Class | What it is |
|---|---|
| `.list`, `.row` | A list, and a row of it that is 60 px high |
| `.what`, `.ends` | In a row, the name with its second line, and the icons at the end |
| `.field`, `.paper` | Paper to type a line on, and a sheet for more |
| `.head` | The start of a page about one thing: its mark, its name and its actions |
| `.time` | An entry of a history, joined to the next one by a rule |
| `.chip` | A small choice beside a title |
| `.grow`, `.center` | What takes the free room of a line, and a line whose parts stand in the middle |
| `.soft`, `.small`, `.serif`, `.mono` | Quieter, smaller, serif and fixed-width text |
| `.cut` | Text that ends in an ellipsis where the room ends |

## Marks

A mark is a small picture that stands for something: `Tile` for a thing, `Avatar` for a person, `Patches` for content, and `Emblem` for the app.

The first three take their colors from an ID. A string puts the eight tones of `kit.css` in an order of its own, which is the same in every app. A tile shows the first tone, an avatar the first two, and patches the first four. Two IDs share a first tone one time in eight, so a letter, an icon or the ID itself always stands beside it. Two contents have the same patches one time in 1,680.

Pass what identifies the thing: the full UUID of a user, the ID of a document, the hash of a text.

An `Emblem` is a white shape with black details on a black tile of 32 by 32 units. Its eyes are shut in `Empty` and `Unread`. In a `Gate` they open when someone reaches for the button.

## Values to copy

A value that people use elsewhere, such as an ID, a hash, an address or a command, stands on a `Slip`. One click copies all of it.

A slip is as high as its line and takes its size from it, so it fits into a sentence or a row. It shows eight characters of a UUID or a hash. An address or a command shows whole, and ends in an ellipsis where the room ends.

Use `CopyButton` for the one value that a page is about, `CopyIconButton` in a row that shows a name in place of the value, and `CopyMenuItem` in a menu. Plain `code` is for what people only read.

## Waiting

A page shows at once whatever is known, and nothing on it jumps. One rule for the data and one for the layout do this.

An answer is as recent as its question. The server looked at some time after the question was sent, so the answer has every change made before that, and may lack those made since. When it arrived says nothing. `answers` keeps one value for each `key` of a `Source` and compares times by this rule:

- A screen gets the value of the last visit in its first frame (`old`), and the new one when it is here (`fresh`). A form starts from a `fresh` one only, through `useStart`.
- After a change, call `answers.changed(name)` to read again, `answers.settle(source, value)` if the server responded with the new value, or `answers.amend(name, how)` to make the same change to what is known here.
- `answers.ahead(source)` reads before a screen opens. Start with what the first page needs, together with the check of who is signed in. `speculate` does it for a link once a pointer rests on it for 65 ms.
- Signing out calls `answers.forget()`. Values are in memory only. Beyond a hundred, the one that was unused for longest goes, unless a screen shows it.

Nothing is drawn below a part of unknown height. Put such a part into `Unroll`. While it waits it is one line high, and the parts below it are not drawn, though they are there and load. So every part gets its place once, and one caret moves on the page, however many parts wait.

See first whether the height can be known. A chart can draw its axes before its data is here. A long list can show its first rows and end in `More`. Where one question follows another in the same place, as in tabs or a search, `useKept` leaves the old answer there until the new one is here.

## Failing

A message stands where the person already looks, and nothing moves. The place depends on what failed.

| What failed | Where it says so | How long |
|---|---|---|
| Something typed, or sending it | Over the input, in a red ring | For a moment, and the ring until someone types |
| An action on a row, a page or a section | Over the second line, or over the title of the section | For a moment |
| Reading | `Unread`, whose button asks again for all that failed on the screen | Until it was read |
| Signing in | Under the button of a `Gate`, whose emblem shakes its head | Until the next try |

`InPlace` does the first two. Its message lies over the children, which keep their room, their focus and what was typed.

- The first key, click or tap brings the children back, and that key counts. A finger that only scrolls does not.
- The message stays as long as reading takes: 0.75 s to notice it, then 17 characters a second, and at least 2 s.
- Give the cause alone, in a phrase that fits one line on a phone. That is about 24 characters, such as "Already taken" or "Could not save". The place shows what failed, and the button shows what to do next. A status code or the name of an exception helps only those who can open the developer tools, and it is there for them.

`useAction` keeps the error of one action, so each row has its own. Throw `Invalid` to name the field whose value was turned down. Work that opens another page when it is done asks `isHere` first, so that whoever has left stays where they are. If a thing does not exist, that is an answer too: the source gives `null`, and the page shows `Empty`.

Advice is a `Note` with `kind="warn"`. It is amber, has an icon, and stays.
