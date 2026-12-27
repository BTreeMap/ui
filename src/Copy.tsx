import { use, type ReactNode } from "react";
import { Check, CircleAlert, Copy, type LucideIcon } from "lucide-react";
import { Button, Glyph, IconButton } from "./Button.tsx";
import { Avatar } from "./Mark.tsx";
import { CloseMenu, MenuItem } from "./Menu.tsx";
import { useCopy, type Copying } from "./useCopy.ts";
import { shortId } from "./words.ts";

/** Value to copy, or a way to get it. */
type Text = string | (() => Promise<string>);

const shown = (state: Copying, icon: LucideIcon) => ({ idle: icon, busy: icon, done: Check, failed: CircleAlert })[state];

// Screen readers miss icon change.
const Said = ({ state }: { state: Copying }) => (
    <span role="status" className="said">
        {{ idle: "", busy: "", done: "Copied", failed: "Not copied" }[state]}
    </span>
);

/** Copies the one value that a page is about. */
export function CopyButton({ text, icon = Copy, kind = "main", children, autoFocus }: { text: Text; icon?: LucideIcon; kind?: "main" | ""; children: string; autoFocus?: boolean }) {
    const [state, copy] = useCopy(text);
    return (
        <>
            <Button kind={kind} icon={shown(state, icon)} busy={state === "busy"} onClick={copy} autoFocus={autoFocus}>
                {children}
            </Button>
            <Said state={state} />
        </>
    );
}

/** Copies the value of a row that shows its name. */
export function CopyIconButton({ text, label }: { text: Text; label: string }) {
    const [state, copy] = useCopy(text);
    return (
        <>
            <IconButton label={label} icon={shown(state, Copy)} busy={state === "busy"} onClick={copy} />
            <Said state={state} />
        </>
    );
}

/** Copies from a `Menu`, which closes once it is done. */
export function CopyMenuItem({ text, icon = Copy, children }: { text: Text; icon?: LucideIcon; children: string }) {
    const [state, copy] = useCopy(text, 900, use(CloseMenu));
    return (
        <MenuItem icon={shown(state, icon)} stay onSelect={copy}>
            {{ idle: children, busy: children, done: "Copied", failed: "Not copied" }[state]}
        </MenuItem>
    );
}

/** Value that people use elsewhere: an ID, a hash, an address, a command. Shows what fits, copies all. `what` names it for screen readers. */
export function Slip({ text, what, mark }: { text: string; what: string; mark?: ReactNode }) {
    const [state, copy] = useCopy(text);
    return (
        <>
            <button type="button" className="slip" title={text} aria-label={`Copy ${what} ${shortId(text)}`} onClick={copy}>
                {mark}
                <code>{shortId(text)}</code>
                <Glyph icon={shown(state, Copy)} size={12} />
            </button>
            <Said state={state} />
        </>
    );
}

/** Slip with the ID of a user, and their avatar. */
export const UserId = ({ id }: { id: string }) => <Slip text={id} what="user ID" mark={<Avatar id={id} />} />;
