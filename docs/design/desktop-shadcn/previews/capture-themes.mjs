import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { PNG } from 'pngjs';

const THEMES = ['light', 'dark', 'eink', 'nord', 'catppuccin-macchiato', 'dracula', 'gruvbox-light', 'gruvbox-dark', 'oled', 'sepia'];
const VIEWS = ['agenda', 'inbox', 'settings'];
const BASE = process.env.MINDWTR_URL ?? 'http://localhost:5173';
const REPO = join(import.meta.dirname, '..', '..', '..', '..');
const DEFAULT_OUT = join(REPO, 'docs', 'design', 'desktop-shadcn', 'previews', 'baseline');

const fileName = (theme, view) => `${theme}_${view}.png`;

async function capture(outDir) {
    mkdirSync(outDir, { recursive: true });
    const browser = await chromium.launch();
    for (const theme of THEMES) {
        const context = await browser.newContext({
            viewport: { width: 1280, height: 800 },
            locale: 'en-US',
            colorScheme: 'light',
        });
        await context.addInitScript(([themeKey, themeValue, onboardingKey]) => {
            window.localStorage.setItem(themeKey, themeValue);
            window.localStorage.setItem(onboardingKey, 'dismissed');
        }, ['mindwtr-theme', theme, 'mindwtr:desktop:first-run-onboarding:v1']);
        const page = await context.newPage();
        for (const view of VIEWS) {
            await page.goto(`${BASE}/?view=${view}`);
            await page.waitForSelector('[data-main-content]');
            if (view === 'settings') {
                await page.waitForSelector('[data-settings-key]');
            } else {
                await page.waitForSelector(`[data-sidebar-item][data-view="${view}"][aria-current="page"]`);
            }
            await page.evaluate(() => document.fonts.ready);
            let stable = null;
            for (let attempt = 0; attempt < 10; attempt += 1) {
                await page.waitForTimeout(attempt === 0 ? 400 : 250);
                const shot = await page.screenshot({ animations: 'disabled' });
                if (stable && stable.equals(shot)) break;
                stable = shot;
            }
            const path = join(outDir, fileName(theme, view));
            writeFileSync(path, stable);
            console.log(`captured ${path}`);
        }
        await context.close();
    }
    await browser.close();
}

function compare(dirA, dirB) {
    let failures = 0;
    for (const theme of THEMES) {
        for (const view of VIEWS) {
            const name = fileName(theme, view);
            const a = readFileSync(join(dirA, name));
            const b = readFileSync(join(dirB, name));
            if (a.equals(b)) {
                console.log(`IDENTICAL ${name}`);
                continue;
            }
            failures += 1;
            const pa = PNG.sync.read(a);
            const pb = PNG.sync.read(b);
            if (pa.width !== pb.width || pa.height !== pb.height) {
                console.log(`DIFF ${name} size ${pa.width}x${pa.height} vs ${pb.width}x${pb.height}`);
                continue;
            }
            let diff = 0;
            const first = [];
            for (let i = 0; i < pa.data.length; i += 4) {
                if (pa.data[i] !== pb.data[i] || pa.data[i + 1] !== pb.data[i + 1]
                    || pa.data[i + 2] !== pb.data[i + 2] || pa.data[i + 3] !== pb.data[i + 3]) {
                    diff += 1;
                    if (first.length < 5) {
                        const pixel = i / 4;
                        first.push(`${Math.floor(pixel % pa.width)},${Math.floor(pixel / pa.width)}`);
                    }
                }
            }
            console.log(`DIFF ${name} pixels=${diff} first=${first.join(' ')}`);
        }
    }
    console.log(failures === 0 ? 'ALL IDENTICAL' : `${failures} files differ`);
    process.exitCode = failures === 0 ? 0 : 1;
}

const [command, argA, argB] = process.argv.slice(2);
if (command === 'capture') {
    await capture(argA ?? DEFAULT_OUT);
} else if (command === 'compare') {
    compare(argA ?? DEFAULT_OUT, argB);
} else {
    console.error('usage: bun capture-themes.mjs capture <outdir> | compare <dirA> <dirB>');
    process.exitCode = 1;
}
