import { ahead, type Source } from "./answers.ts";

// ms. Pointer or finger that rests will press. Sweep and scroll will not.
const REST = 65;
let resting: number | undefined;
const stop = () => window.clearTimeout(resting);

/** For a link: reads what its page needs once a pointer rests on it, which is a guess that it will be pressed. Spread the result on the link. */
export function speculate(sources: () => readonly Source<unknown>[]) {
    const go = () => {
        stop();
        ahead(...sources());
    };
    return {
        onPointerEnter: () => {
            stop();
            resting = window.setTimeout(go, REST);
        },
        // Mouse button down: at once.
        onPointerDown: (e: { pointerType: string }) => e.pointerType === "mouse" && go(),
        onPointerLeave: stop,
        onPointerCancel: stop,
        onFocus: go,
    };
}
