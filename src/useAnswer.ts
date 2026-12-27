import { useState, useSyncExternalStore } from "react";
import { Look, WAITING, type Answer, type Fresh, type Source } from "./answers.ts";

const nothing = () => () => {};
const waiting = () => WAITING;

/** What a source answers, for as long as the screen shows it. Without a source it waits. */
export function useAnswer<T>(source: Source<T> | null): Answer<T> {
    const [look, setLook] = useState(() => source && new Look(source));
    if (look?.key !== source?.key) setLook(source && new Look(source));
    return useSyncExternalStore<Answer<T>>(look?.open ?? nothing, look?.answer ?? waiting);
}

/** For one place that shows one question after another: the old answer stays until the new one is here. The second value says that it does. Give it to `aria-busy`, and a long wait turns pale. */
export function useKept<T>(answer: Answer<T>): [Answer<T>, boolean] {
    const [kept, setKept] = useState(answer);
    if (answer.tag === "waiting") return kept.value === undefined ? [answer, false] : [kept, true];
    if (answer !== kept) setKept(answer);
    return [answer, false];
}

/** Value that a form starts from: the first fresh one. Later ones never change what someone edits. */
export function useStart<T>(answer: Answer<T>): T | undefined {
    const [start, setStart] = useState<Fresh<T>>();
    if (!start && answer.tag === "fresh") setStart(answer);
    return start?.value;
}
