<img src="https://raw.githubusercontent.com/BTreeMap/ui/main/docs/emblem.svg" width="72" alt="">

# noiseless

Minimalist React UI kit designed for low cognitive load.

<p>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/BTreeMap/ui/main/docs/screens-dark.webp">
  <img src="https://raw.githubusercontent.com/BTreeMap/ui/main/docs/screens-light.webp" width="820" alt="Two screens on a phone: a sign-in page with the drawing of a sleeping heron, and a list of recipes with a field to add one and an open menu">
</picture>
</p>

noiseless has the controls and states of a small web app: buttons, menus, fields, sign-in, values to copy, loading and errors. The styles are plain CSS, so a page without React can use them too.

## Getting started

```bash
npm install noiseless react react-dom lucide-react
```

This page reads a list from a server and shows it.

```tsx
import { createRoot } from "react-dom/client";
import { Empty, Tile, Unread, Unroll, useAnswer, type Emblem, type Source } from "noiseless";
import "noiseless/kit.css";

const emblem: Emblem = { name: "Recipes", shape: <circle cx="16" cy="16" r="11" />, eyes: [[12, 15], [20, 15]], eye: 1.35 };

const recipes: Source<{ id: string; name: string }[]> = {
    key: "recipes",
    read: async (signal) => {
        const response = await fetch("/recipes.json", { signal }).catch(() => null);
        if (!response?.ok) throw new Error("No response");
        return response.json();
    },
};

function Recipes() {
    const answer = useAnswer(recipes);
    if (answer.tag === "failed") return <Unread emblem={emblem} busy={answer.busy}>{answer.error}</Unread>;
    return (
        <Unroll ready={answer.value !== undefined}>
            {answer.value?.length === 0 && <Empty emblem={emblem}>No recipes yet</Empty>}
            <ul className="list">
                {answer.value?.map(({ id, name }) => (
                    <li key={id} className="row">
                        <Tile id={id} name={name} />
                        <span className="what">{name}</span>
                    </li>
                ))}
            </ul>
        </Unroll>
    );
}

createRoot(document.getElementById("root")!).render(
    <div className="page">
        <Recipes />
    </div>,
);
```

It covers every case: a list that is still on its way, a server that does not respond, with a button to try again, and a list with nothing in it.

## Parts

| Name | What it is |
|---|---|
| `Gate` | A screen with one thing to do, such as sign in |
| `Button`, `IconButton` | An action, with words or with an icon alone |
| `Menu`, `MenuItem` | Actions that do not have to be on the screen |
| `Choice`, `SearchField`, `Whose` | Ways to narrow a list: by an option, by text, by who made it |
| `CopyButton`, `CopyIconButton`, `CopyMenuItem` | Three forms of an action that copies a value |
| `Slip`, `UserId` | A value in a sentence or a row that is copied with one click |
| `Tile`, `Avatar`, `Patches`, `Emblem` | Marks, which are small pictures for a thing, a person, content and the app |
| `Note`, `InPlace` | A message with a place of its own, and one that lies over what it is about |
| `Unroll`, `Unread`, `Empty`, `More` | A part that waits, that could not be read, that has nothing in it, that goes on |
| `Made` | What someone just made, and the next step with it |
| `useAction`, `Invalid`, `useConfirm` | Run what a button does, name the field that was turned down, ask before what cannot be undone |
| `useAnswer`, `useKept`, `useStart` | What a server said: on a screen, while the next answer is on its way, in a form |
| `answers`, `pages`, `speculate` | Read again after a change, add the next page to a list, read before a link is pressed |
| `SIZE`, `tooLong`, `day`, `shortId` | Short texts for lengths, dates and IDs |

To see them all, light and dark, run `npm install` and `npm run dev` in a clone of this repository.

## Design

- Each screen has one `main` button. Other actions are quieter or in a menu.
- Nothing on the screen moves when something loads or fails. An error covers the field or row it is about for a moment, and typing brings the field back at once.
- An error gives the cause in one short line, such as "Already taken". It has no status code.
- Color marks a state or tells things apart. Everything else is warm paper and ink, light or dark as the device is set.
- The same ID always gets the same color, so people can find a thing again before they read its name.
- Text uses the fonts of the device. No font is downloaded.

The [design guide](docs/design.md) explains how to build a screen by these rules.

## License

[MIT](LICENSE)
