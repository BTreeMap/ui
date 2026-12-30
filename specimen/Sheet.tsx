import { StrictMode, useState, useSyncExternalStore, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { Check, CloudOff, Copy, Folder, Link, LogOut, Pencil, Search, Snail, Trash2, UtensilsCrossed } from "lucide-react";
import {
    Avatar, Button, Choice, CopyButton, CopyIconButton, CopyMenuItem, day, Empty, Gate, IconButton, InPlace, Made, Menu, MenuItem, More,
    Note, Patches, SearchField, Slip, speculate, Tile, Unread, Unroll, useAction, useAnswer, useConfirm, useKept, UserId, UserMenuItems, Whose, type Emblem,
} from "../src/index.ts";
import "../src/kit.css";
import "./sheet.css";
import drawing from "../docs/emblem.svg?raw";
import icon from "../docs/emblem.svg";
import { create, ME, more, recipes, remove, server, type Filters, type Recipe } from "./recipes.ts";

const [, shape] = / d="([^"]+)"/.exec(drawing)!;
const heron: Emblem = {
    name: "Noiseless",
    shape: <path d={shape} />,
    eyes: [[13.6, 9.6]],
    eye: 1.3,
};

const linkTo = (recipe: Recipe) => `kit.example.com/${recipe.id}`;

function Sheet() {
    return (
        <div className="page">
            <header>
                <a href="#" className="app">
                    <img src={icon} alt="" width={36} height={36} />
                    {heron.name}
                </a>
                <Account />
            </header>
            <main>
                <New />
                <Recipes />
                <Marks />
                <Buttons />
                <Values />
                <Notes />
                <States />
            </main>
        </div>
    );
}

function Account() {
    const [slow, setSlow] = useState(server.slow);
    const [fails, setFails] = useState(server.fails);
    return (
        <Menu
            label="kit@example.com"
            trigger={<Avatar id={ME} />}
            head={
                <div className="who">
                    <Avatar id={ME} large />
                    <span className="cut">kit@example.com</span>
                </div>
            }
        >
            <CopyMenuItem text={ME} icon={Copy}>
                Copy user ID
            </CopyMenuItem>
            <MenuItem icon={slow ? Check : Snail} stay onSelect={() => setSlow((server.slow = !slow))}>
                Slow server
            </MenuItem>
            <MenuItem icon={fails ? Check : CloudOff} stay onSelect={() => setFails((server.fails = !fails))}>
                Failing server
            </MenuItem>
            <MenuItem icon={LogOut} onSelect={() => (location.hash = "gate")}>
                Sign out
            </MenuItem>
        </Menu>
    );
}

function New() {
    const [made, setMade] = useState<Recipe>();
    const [name, setName] = useState("");
    const { busy, error, errorAt, run, clear } = useAction();
    if (made) {
        return (
            <Made mark={<Tile id={made.id} name={made.name} large />} name={made.name} sub={linkTo(made)} again="New recipe" onAgain={() => setMade(undefined)}>
                <CopyButton text={`https://${linkTo(made)}`} icon={Link} autoFocus>
                    Copy link
                </CopyButton>
            </Made>
        );
    }
    return (
        <form
            className="field first"
            onSubmit={(e) => {
                e.preventDefault();
                void run(async (isHere) => {
                    const recipe = await create(name);
                    if (isHere()) location.hash = recipe.id;
                    setMade(recipe);
                    setName("");
                });
            }}
        >
            <UtensilsCrossed size={20} aria-hidden />
            <InPlace error={errorAt("name") ?? error}>
                <input
                    aria-label="Name"
                    placeholder="Name of a recipe"
                    value={name}
                    aria-invalid={Boolean(errorAt("name"))}
                    onChange={(e) => {
                        clear();
                        setName(e.target.value);
                    }}
                />
            </InPlace>
            <Button kind="main" type="submit" busy={busy} disabled={!name.trim()}>
                Create
            </Button>
        </form>
    );
}

function Recipes() {
    const [filters, setFilters] = useState<Filters>({ q: "" });
    const [searching, setSearching] = useState(false);
    const [answer, isAsking] = useKept(useAnswer(recipes(filters)));
    const { value: list, error } = answer;
    const toggle = () => {
        setSearching(!searching);
        setFilters({ ...filters, q: "" });
    };
    return (
        <section className="group">
            <div className="line">
                <h2>
                    <InPlace error={list && error}>
                        <span>Recipes</span>
                    </InPlace>
                </h2>
                <Whose me={ME} everyone by={filters.by} onChange={(by) => setFilters({ ...filters, by })} />
                <span className="grow" />
                <span className="ends">
                    <IconButton label="Search" icon={Search} aria-pressed={searching} onClick={toggle} />
                </span>
            </div>
            {searching && <SearchField q={filters.q} onSearch={(q) => setFilters({ ...filters, q })} onClose={toggle} />}
            {answer.tag === "failed" ? (
                <Unread emblem={heron} busy={answer.busy}>
                    {answer.error}
                </Unread>
            ) : (
                <Unroll ready={list !== undefined}>
                    {list?.items.length === 0 && <Empty emblem={heron}>Nothing found</Empty>}
                    <ul className="list" aria-busy={isAsking}>
                        {list?.items.map((recipe) => <Row key={recipe.id} recipe={recipe} onUser={(by) => setFilters({ ...filters, by })} />)}
                    </ul>
                </Unroll>
            )}
            <More next={list?.next ?? null} read={(next) => more(filters, next)} />
        </section>
    );
}

function Row({ recipe, onUser }: { recipe: Recipe; onUser: (by: string) => void }) {
    const { id, name, by, at } = recipe;
    const other = by === ME ? undefined : by;
    const { error, run } = useAction();
    const [dialog, confirm] = useConfirm();
    const ask = async () => {
        const yes = await confirm({ mark: <Tile id={id} name={name} large />, title: `Remove ${name}?`, body: "This cannot be undone.", action: "Remove", danger: true });
        if (yes) await run(() => remove(recipe));
    };
    return (
        <li className="row">
            <Tile id={id} name={name} by={other} />
            <a href="#" className="what" {...speculate(() => [recipes({ q: name })])}>
                <span className="cut">{name}</span>
                <InPlace error={error}>
                    <span className="soft cut">{day(at)}</span>
                </InPlace>
            </a>
            <span className="ends">
                <CopyIconButton text={`https://${linkTo(recipe)}`} label={`Copy link to ${name}`} />
                <Menu label={`More for ${name}`}>
                    {other && <UserMenuItems id={other} onAll={() => onUser(other)} />}
                    <MenuItem icon={Trash2} danger onSelect={() => void ask()}>
                        Remove
                    </MenuItem>
                </Menu>
            </span>
            {dialog}
        </li>
    );
}

const Mark = ({ name, what, children }: { name: string; what: string; children: ReactNode }) => (
    <li className="row">
        <span className="mark">{children}</span>
        <div className="what">
            <span>{name}</span>
            <span className="soft small">{what}</span>
        </div>
    </li>
);

const Marks = () => (
    <section className="group">
        <h2>Marks</h2>
        <ul className="list marks">
            <Mark name="Tile" what="A thing">
                <Tile id="folder" icon={Folder} />
            </Mark>
            <Mark name="Avatar" what="A person">
                <Avatar id={ME} />
            </Mark>
            <Mark name="Patches" what="Content">
                <Patches id="8b1a9953c4611296a827abf8c47804d7" />
            </Mark>
            <Mark name="Emblem" what="The app">
                <img src={icon} alt="" width={40} height={40} />
            </Mark>
        </ul>
    </section>
);

function Buttons() {
    const [order, setOrder] = useState("Newest");
    return (
        <section className="group">
            <h2>Buttons</h2>
            <div className="line">
                <Button kind="main">Main</Button>
                <Button>Plain</Button>
                <Button kind="danger">Danger</Button>
                <Button busy icon={Pencil}>
                    Busy
                </Button>
            </div>
            <div className="line">
                <Choice label="Order" shown={order} value={order} onChange={(e) => setOrder(e.target.value)}>
                    <option>Newest</option>
                    <option>Oldest</option>
                </Choice>
                <Button kind="quiet">Quiet</Button>
                <IconButton label="Edit" icon={Pencil} />
                <IconButton label="Search" icon={Search} aria-pressed />
            </div>
        </section>
    );
}

const Values = () => (
    <section className="group">
        <h2>Values</h2>
        <p>
            Sent to <Slip text="kit@example.com" what="address" /> by <UserId id={ME} />
        </p>
    </section>
);

const Notes = () => (
    <section className="group">
        <h2>Notes</h2>
        <Note kind="ok">Saved</Note>
        <Note kind="warn">This is your only passkey. Add another.</Note>
    </section>
);

const States = () => (
    <section className="group">
        <h2>States</h2>
        <div className="states">
            <Unread emblem={heron} busy={false} onRetry={() => {}}>
                No response
            </Unread>
            <Empty emblem={heron}>No recipes yet</Empty>
        </div>
    </section>
);

const onHash = (redraw: () => void) => {
    addEventListener("hashchange", redraw);
    return () => removeEventListener("hashchange", redraw);
};

function Specimen() {
    const hash = useSyncExternalStore(onHash, () => location.hash);
    if (hash !== "#gate") return <Sheet />;
    return (
        <Gate emblem={heron} foot={<Button kind="quiet">New account</Button>}>
            <Button kind="main" onClick={() => (location.hash = "")}>
                Sign in
            </Button>
        </Gate>
    );
}

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <Specimen />
    </StrictMode>,
);
