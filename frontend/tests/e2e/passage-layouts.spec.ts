import { expect, test } from "@playwright/test";

/**
 * 3-Viewport Regression Suite (Mobile, Tablet, Desktop) for passage pages.
 * Guards against:
 *   - Multi-row wrapping of the passage-chain nav bar
 *   - Oversized text-driven Nano Banana button (must remain a small fixed square)
 *   - Mantra getting pushed down on mobile instead of sitting immediately at top
 *   - Horizontal overflow on any viewport
 *   - Wide desktop 2-column Anvayakrama slide regressing into stacked layout
 */

const TARGET_URL = "/passage/VG%3ARV%3ASAK%3AM01%3AS040%3AV001";

const VIEWPORTS = [
    { name: "mobile", width: 390, height: 844, expectWideTwoCol: false },
    { name: "tablet", width: 820, height: 1180, expectWideTwoCol: false },
    { name: "desktop", width: 1440, height: 900, expectWideTwoCol: true },
] as const;

for (const vp of VIEWPORTS) {
    test.describe(`Passage layout regression — ${vp.name} (${vp.width}x${vp.height})`, () => {
        test.use({ viewport: { width: vp.width, height: vp.height } });

        test(`preserves 1-row chain bar, square Nano Banana button, and mantra placement on ${vp.name}`, async ({
            page,
        }) => {
            await page.goto(TARGET_URL, { waitUntil: "networkidle" });

            // 1. Zero horizontal overflow on the viewport scroll container
            const overflow = await page.evaluate(() => {
                const scroller =
                    document.querySelector<HTMLElement>(".va-acrylic-scroll") ??
                    document.documentElement;
                return scroller.scrollWidth - scroller.clientWidth;
            });
            expect(overflow).toBeLessThanOrEqual(2);

            // 2. Passage-chain nav bar stays strictly ONE row (no multi-row wrapping)
            const chainBar = page.getByTestId("passage-chain-slider");
            await expect(chainBar).toBeVisible();
            const chainBox = await chainBar.boundingBox();
            expect(chainBox).not.toBeNull();
            expect(chainBox!.height).toBeLessThanOrEqual(56);

            // 3. Nano Banana button is a small fixed square (<= 44x44, never stretched by text)
            const nanoBtn = page.getByTestId("nano-banana-generate-btn");
            await expect(nanoBtn).toBeVisible();
            const nanoBox = await nanoBtn.boundingBox();
            expect(nanoBox).not.toBeNull();
            expect(nanoBox!.width).toBeLessThanOrEqual(44);
            expect(nanoBox!.height).toBeLessThanOrEqual(44);
            expect(Math.abs(nanoBox!.width - nanoBox!.height)).toBeLessThanOrEqual(4);

            // 4. Devanagari mantra is visible near the top on mobile (immediately after 1-row bar + title)
            const mantra = page.locator(".va-devanagari-mantra").first();
            await expect(mantra).toBeVisible();
            const mantraBox = await mantra.boundingBox();
            expect(mantraBox).not.toBeNull();
            if (vp.name === "mobile") {
                expect(mantraBox!.y).toBeLessThan(280);
            }

            // 5. Desktop keeps the wide 2-column Anvayakrama slide side-by-side
            if (vp.expectWideTwoCol) {
                const leftBox = await page.locator(".va-anvaya-left").boundingBox();
                const rightBox = await page.locator(".va-anvaya-chain").boundingBox();
                expect(leftBox).not.toBeNull();
                expect(rightBox).not.toBeNull();
                expect(rightBox!.x).toBeGreaterThan(leftBox!.x + leftBox!.width * 0.5);
            }
        });
    });
}

test.describe("Zero-CLS unknown -> known fabric-frame transition", () => {
    test.use({ viewport: { width: 390, height: 844 } });

    test("transitions from unknown to known state with CLS < 0.01 and 0px chain-bar shift", async ({
        page,
    }) => {
        await page.route("**/api/nano-banana", async (route) => {
            await new Promise((r) => setTimeout(r, 120));
            await route.fulfill({
                status: 200,
                contentType: "application/json",
                body: JSON.stringify({
                    imageUrl: "/art/generated/VG_RV_SAK_M01_S035_V010.png",
                    source: "nano-banana",
                }),
            });
        });

        await page.goto(TARGET_URL, { waitUntil: "networkidle" });

        // Install a PerformanceObserver for layout-shift before clicking generate
        await page.evaluate(() => {
            (window as unknown as { __vaCls: number }).__vaCls = 0;
            const obs = new PerformanceObserver((list) => {
                for (const entry of list.getEntries()) {
                    const ls = entry as PerformanceEntry & {
                        value?: number;
                        hadRecentInput?: boolean;
                    };
                    if (!ls.hadRecentInput && typeof ls.value === "number") {
                        (window as unknown as { __vaCls: number }).__vaCls += ls.value;
                    }
                }
            });
            obs.observe({ type: "layout-shift", buffered: false });
        });

        const rightGroupBefore = await page.locator(".va-chain-right-group").boundingBox();
        const readerBefore = await page.locator(".va-reader-layout").boundingBox();
        expect(rightGroupBefore).not.toBeNull();
        expect(readerBefore).not.toBeNull();

        // Trigger unknown -> weaving -> known fabric-frame shift
        await page.getByTestId("nano-banana-generate-btn").click();
        await expect(page.getByTestId("fabric-frame-overlay")).toBeVisible({ timeout: 5000 });
        await expect(page.getByTestId("fabric-frame-toggle-btn")).toBeVisible();

        // Wait for spring animation to settle
        await page.waitForTimeout(700);

        const rightGroupAfter = await page.locator(".va-chain-right-group").boundingBox();
        const readerAfter = await page.locator(".va-reader-layout").boundingBox();
        const totalCls = await page.evaluate(
            () => (window as unknown as { __vaCls: number }).__vaCls,
        );

        // Zero CLS (down from 0.7818 in trace!) and zero shift on reader layout + chain bar
        expect(totalCls).toBeLessThan(0.01);
        expect(Math.abs(rightGroupAfter!.x - rightGroupBefore!.x)).toBeLessThanOrEqual(1);
        expect(Math.abs(rightGroupAfter!.width - rightGroupBefore!.width)).toBeLessThanOrEqual(1);
        expect(Math.abs(readerAfter!.y - readerBefore!.y)).toBeLessThanOrEqual(1);
    });
});
