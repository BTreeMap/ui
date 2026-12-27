import { Fingerprint, UserRound, UsersRound } from "lucide-react";
import { Choice } from "./Choice.tsx";
import { CopyMenuItem } from "./Copy.tsx";
import { Avatar } from "./Mark.tsx";
import { MenuItem } from "./Menu.tsx";
import { shortId } from "./words.ts";

/** Choice beside the title of a list: everyone's things, your own, or those of the user `by`. `everyone` says that the user may see all. */
export function Whose({ me, everyone, by, onChange }: { me: string; everyone: boolean; by?: string; onChange: (by?: string) => void }) {
    const other = by === me ? undefined : by;
    if (!everyone && !other) return null;
    return (
        <Choice
            label="Created by"
            mark={by ? <Avatar id={by} /> : <UsersRound size={16} aria-hidden />}
            shown={other ? shortId(other) : by ? "You" : "Everyone"}
            value={by ?? ""}
            onChange={(e) => onChange(e.target.value || undefined)}
        >
            {everyone && <option value="">Everyone</option>}
            <option value={me}>You</option>
            {other && <option value={other}>{shortId(other)}</option>}
        </Choice>
    );
}

/** For the menu of a thing that someone else made. */
export function UserMenuItems({ id, onAll }: { id: string; onAll: () => void }) {
    return (
        <>
            <MenuItem icon={UserRound} onSelect={onAll}>
                All by this user
            </MenuItem>
            <CopyMenuItem text={id} icon={Fingerprint}>
                Copy user ID
            </CopyMenuItem>
        </>
    );
}
