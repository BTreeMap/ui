import type { ComponentProps } from "react";
import { LoaderCircle, type LucideIcon } from "lucide-react";

type Props = Omit<ComponentProps<"button">, "className"> & {
    /** Its work is running. The label stays, so nothing moves. */
    busy?: boolean;
};

/** One `main` a screen. `quiet` has no ring. `danger` is for what cannot be undone. */
export function Button({ kind = "", icon: Icon, busy = false, disabled, children, ...rest }: Props & { kind?: "main" | "quiet" | "danger" | ""; icon?: LucideIcon }) {
    return (
        <button type="button" className={`button ${kind}`} disabled={disabled || busy} aria-busy={busy} {...rest}>
            {Icon && <Glyph icon={Icon} busy={busy} size={18} />}
            {children}
        </button>
    );
}

/** Button without words. `label` is its tooltip, and its name for screen readers. */
export function IconButton({ label, icon, busy = false, disabled, ...rest }: Omit<Props, "children"> & { label: string; icon: LucideIcon }) {
    return (
        <button type="button" className="button icon" title={label} aria-label={label} disabled={disabled || busy} aria-busy={busy} {...rest}>
            <Glyph icon={icon} busy={busy} size={20} />
        </button>
    );
}

export function Glyph({ icon: Icon, busy = false, size }: { icon: LucideIcon; busy?: boolean; size: number }) {
    return busy ? <LoaderCircle size={size} className="spin" aria-hidden /> : <Icon size={size} aria-hidden />;
}
