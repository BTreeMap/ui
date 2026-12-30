import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { chromium, type Browser, type Page } from "playwright-core";
import { build, preview, type PreviewServer } from "vite";

// Real Chrome. Other place: CHROME=/path/to/chrome npm run e2e
const executablePath = process.env.CHROME ?? "/usr/bin/google-chrome";
const root = new URL(".", import.meta.url).pathname;
const outDir = new URL("../node_modules/.cache/specimen", import.meta.url).pathname;

let site: PreviewServer;
let chrome: Browser;
before(async () => {
    await build({ root, logLevel: "error", build: { outDir, emptyOutDir: true, rolldownOptions: { input: `${root}sheet.html` } } });
    site = await preview({ root, logLevel: "error", build: { outDir }, preview: { port: 0 } });
    chrome = await chromium.launch({ executablePath });
});
after(async () => {
    await chrome?.close();
    await site?.close();
});

// Sheet on a phone, with sums of what jumped.
async function open(hash = ""): Promise<Page> {
    const context = await chrome.newContext({ viewport: { width: 390, height: 844 }, permissions: ["clipboard-read", "clipboard-write"] });
    const page = await context.newPage();
    page.on("pageerror", (error) => assert.fail(error));
    await page.clock.install();
    await page.addInitScript(() => {
        Object.assign(window, { jumped: 0 });
        new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) Object.assign(window, { jumped: (window as unknown as { jumped: number }).jumped + (entry as unknown as { value: number }).value });
        }).observe({ type: "layout-shift", buffered: true });
    });
    await page.goto(`${site.resolvedUrls!.local[0]}sheet.html${hash}`);
    return page;
}
// From here on timers run only as far as test says. A minute ahead: clock cannot stop in its past.
const pause = async (page: Page) => page.clock.pauseAt((await page.evaluate(() => Date.now())) + 60_000);
const jumped = (page: Page) => page.evaluate(() => (window as unknown as { jumped: number }).jumped);
const reads = (page: Page) => page.evaluate(() => (window as unknown as { server: { reads: number } }).server.reads);
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const turn = async (page: Page, name: "Slow server" | "Failing server") => {
    await button(page, "kit@example.com").click();
    await page.getByRole("menuitem", { name }).click();
    await page.keyboard.press("Escape");
};
// How many elements get their styles computed again while `act` runs.
async function restyled(page: Page, act: () => Promise<void>): Promise<number> {
    const line = await page.context().newCDPSession(page);
    const seen: { name: string; args: { elementCount?: number } }[] = [];
    line.on("Tracing.dataCollected", ({ value }) => seen.push(...(value as unknown as typeof seen)));
    await line.send("Tracing.start", { transferMode: "ReportEvents", traceConfig: { includedCategories: ["devtools.timeline"] } });
    await act();
    await page.evaluate(() => new Promise((drawn) => requestAnimationFrame(() => requestAnimationFrame(drawn))));
    const over = new Promise((done) => line.once("Tracing.tracingComplete", done));
    await line.send("Tracing.end");
    await over;
    return seen.reduce((sum, { name, args }) => sum + (name === "UpdateLayoutTree" ? (args.elementCount ?? 0) : 0), 0);
}
const focused = (page: Page) => page.evaluate(() => (document.activeElement as HTMLElement).innerText || document.activeElement?.getAttribute("aria-label"));

test("a menu opens on its first item, follows the arrow keys, and gives the focus back", async () => {
    const page = await open();
    await button(page, "More for Rye bread").click();
    assert.equal(await focused(page), "All by this user");
    await page.keyboard.press("ArrowDown");
    assert.equal(await focused(page), "Copy user ID");
    await page.keyboard.press("End");
    assert.equal(await focused(page), "Remove");
    await page.keyboard.press("ArrowDown");
    assert.equal(await focused(page), "All by this user");
    await page.keyboard.press("Escape");
    assert.equal(await page.getByRole("menu").count(), 0);
    assert.equal(await focused(page), "More for Rye bread");
    await button(page, "More for Rye bread").click();
    await page.getByRole("heading", { name: "Marks" }).click();
    assert.equal(await page.getByRole("menu").count(), 0);
});

test("what cannot be undone starts on Cancel, and only the button means yes", async () => {
    const page = await open();
    const dialog = page.getByRole("dialog", { name: "Remove Miso soup?" });
    const ask = async () => {
        await button(page, "More for Miso soup").click();
        await page.getByRole("menuitem", { name: "Remove" }).click();
        await dialog.waitFor();
    };
    const no = { Escape: () => page.keyboard.press("Escape"), Enter: () => page.keyboard.press("Enter"), "beside it": () => page.mouse.click(5, 5) };
    for (const say of Object.values(no)) {
        await ask();
        assert.equal(await focused(page), "Cancel");
        await say();
        await dialog.waitFor({ state: "detached" });
        assert.equal(await page.getByText("Miso soup", { exact: true }).count(), 1);
    }
    await ask();
    await dialog.getByRole("button", { name: "Remove" }).click();
    await page.getByText("Miso soup", { exact: true }).waitFor({ state: "detached" });
});

test("a message lies over what was typed, moves nothing, and gives way to the next key", async () => {
    const page = await open();
    const field = page.getByLabel("Name");
    const message = page.getByRole("alert").filter({ hasText: "Already in the book" });
    await page.getByText("Miso soup", { exact: true }).waitFor();
    await field.fill("Rye bread");
    const [place, before] = [await field.boundingBox(), await jumped(page)];
    await field.press("Enter");
    await message.waitFor();
    assert.deepEqual(await field.boundingBox(), place);
    await page.keyboard.type("s");
    assert.equal(await message.count(), 0);
    assert.equal(await field.inputValue(), "Rye breads");
    // Untouched, it goes once it can have been read.
    await field.fill("Rye bread");
    await field.press("Enter");
    const from = Date.now();
    await message.waitFor();
    await message.waitFor({ state: "detached" });
    assert.ok(Date.now() - from >= 1900);
    assert.equal(await field.inputValue(), "Rye bread");
    assert.equal(await jumped(page), before);
});

test("nothing is drawn below what waits, and nothing jumps when it is here", async () => {
    const page = await open();
    const marks = page.getByRole("heading", { name: "Marks" });
    await page.getByText("Miso soup", { exact: true }).waitFor();
    await pause(page);
    await page.getByLabel("Created by").selectOption({ label: "You" });
    // Old answer stays, pale, until new one is here.
    await page.locator('ul[aria-busy="true"]').waitFor();
    assert.ok(await page.getByText("Rye bread", { exact: true }).isVisible());
    assert.ok(await marks.isVisible());
    await page.clock.resume();
    await page.getByText("Rye bread", { exact: true }).waitFor({ state: "detached" });

    const first = await open("#gate");
    await pause(first);
    await button(first, "Sign in").click();
    await first.getByRole("status", { name: "Loading" }).first().waitFor();
    assert.ok(!(await first.getByRole("heading", { name: "Marks" }).isVisible()));
    const before = await jumped(first);
    await first.clock.resume();
    await first.getByText("Miso soup", { exact: true }).waitFor();
    await first.getByRole("heading", { name: "Marks" }).waitFor();
    assert.equal(await jumped(first), before);
});

test("one press asks again for what failed", async () => {
    const page = await open();
    await page.getByText("Miso soup", { exact: true }).waitFor();
    await turn(page, "Failing server");
    await page.getByLabel("Created by").selectOption({ label: "You" });
    const again = page.locator("section", { has: page.getByRole("heading", { name: "Recipes" }) }).getByRole("button", { name: "Try again" });
    await again.waitFor();
    await turn(page, "Failing server");
    await again.click();
    await page.getByText("Miso soup", { exact: true }).waitFor();
    assert.equal(await again.count(), 0);
});

test("a slip shows what fits and copies all of it", async () => {
    const page = await open();
    const slip = page.getByRole("button", { name: "Copy user ID 9c41e07b", exact: true });
    await slip.click();
    await page.getByText("Copied", { exact: true }).first().waitFor({ state: "attached" });
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), "9c41e07b-5d2f-4a86-b1c3-7e0f4d9a2b68");
});

test("a pointer that rests on a link reads ahead, and one that passes does not", async () => {
    const page = await open();
    const link = page.getByRole("link", { name: "Miso soup" });
    await link.waitFor();
    const before = await reads(page);
    await pause(page);
    await link.hover();
    await page.clock.runFor(60);
    await page.mouse.move(5, 5);
    await page.clock.runFor(1000);
    assert.equal(await reads(page), before);
    await link.hover();
    await page.clock.runFor(65);
    assert.equal(await reads(page), before + 1);
});

test("the emblem opens its eyes when someone reaches for the button", async () => {
    const page = await open("#gate");
    const eyes = (state: string) => page.waitForFunction((opacity) => getComputedStyle(document.querySelector(".awake")!).opacity === opacity, state);
    await eyes("0");
    await button(page, "Sign in").hover();
    await eyes("1");
    await page.mouse.move(5, 5);
    await eyes("0");
    await page.keyboard.press("Tab");
    await eyes("1");
});

test("the next page of a list goes below, and a new first page keeps it", async () => {
    const page = await open();
    await button(page, "Show more").click();
    await page.getByText("Oat pancakes", { exact: true }).waitFor();
    await page.getByLabel("Name").fill("Pumpkin soup");
    await button(page, "Create").first().click();
    await page.getByRole("heading", { name: "Pumpkin soup" }).waitFor();
    await page.getByRole("link", { name: "Pumpkin soup" }).waitFor();
    assert.equal(await page.getByText("Oat pancakes", { exact: true }).count(), 1);
});

test("a menu costs the same in a short list and in a long one", async () => {
    const page = await open();
    const menu = page.getByRole("menu");
    await page.getByText("Miso soup", { exact: true }).waitFor();
    const twice = async () => {
        for (let i = 0; i < 2; i++) {
            await button(page, "More for Rye bread").click();
            await menu.waitFor();
            await page.keyboard.press("Escape");
            await menu.waitFor({ state: "detached" });
        }
    };
    await twice();
    const short = await restyled(page, twice);
    await page.locator("li.row", { hasText: "Miso soup" }).evaluate((row) => row.parentElement!.append(...Array.from({ length: 200 }, () => row.cloneNode(true))));
    await twice();
    const long = await restyled(page, twice);
    // One rule with `:has()` and `*` is enough to make it all rows, each time.
    assert.ok(long < short + 100, `${short} styles, and ${long} with 200 rows more`);
});

test("whoever leaves while work runs is not brought back", async () => {
    const page = await open();
    const hash = () => page.evaluate(() => location.hash);
    const creates = async (name: string) => {
        await page.getByLabel("Name").fill(name);
        await button(page, "Create").first().click();
    };
    await creates("Pumpkin soup");
    await page.getByRole("heading", { name: "Pumpkin soup" }).waitFor();
    assert.equal(await hash(), "#pumpkin-soup");
    await button(page, "New recipe").click();
    await turn(page, "Slow server");
    await pause(page);
    await creates("Leek pie");
    await page.evaluate(() => (location.hash = "gate"));
    await button(page, "Sign in").waitFor();
    await page.clock.runFor(3000);
    assert.equal(await hash(), "#gate");
    await page.clock.resume();
    await button(page, "Sign in").click();
    await page.getByRole("link", { name: "Leek pie" }).waitFor();
});
