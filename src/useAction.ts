import { useEffect, useRef, useState } from "react";
import { Invalid } from "./invalid.ts";

const message = (e: unknown): string | undefined => (e instanceof Error ? e.message : String(e));

/** Runs what a button does and keeps its error, or the one of the field that an `Invalid` names. `explain` turns an exception into words, or into nothing when whoever caused it knows. Work that opens another page asks `isHere` first: whoever has left meanwhile stays where they are. */
export function useAction(explain = message) {
    const [busy, setBusy] = useState(false);
    const [failure, setFailure] = useState<{ field?: string; words?: string }>();
    const here = useRef(false);
    useEffect(() => {
        here.current = true;
        return () => {
            here.current = false;
        };
    }, []);
    const clear = () => setFailure(undefined);
    const run = async (work: (isHere: () => boolean) => Promise<void>) => {
        setBusy(true);
        clear();
        try {
            await work(() => here.current);
        } catch (e) {
            setFailure(e instanceof Invalid ? { field: e.field, words: e.message } : { words: explain(e) });
        } finally {
            setBusy(false);
        }
    };
    const errorAt = (field?: string) => (failure?.field === field ? failure?.words : undefined);
    return { busy, error: errorAt(), errorAt, run, clear };
}
