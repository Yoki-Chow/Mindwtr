import { fireEvent, waitFor } from '@testing-library/react';
import { expect } from 'vitest';

export async function expectMenuArrowKeys(menu: HTMLElement): Promise<void> {
    const items = Array.from(menu.querySelectorAll<HTMLElement>('[role^="menuitem"]:not(:disabled):not([data-disabled])'));
    const press = async (key: string, expected: HTMLElement) => {
        expect(fireEvent.keyDown(document.activeElement ?? document.body, { key })).toBe(false);
        await waitFor(() => expect(expected).toHaveFocus());
    };
    await waitFor(() => expect(items[0]).toHaveFocus());
    for (let index = 0; index < items.length; index++) {
        await press('ArrowDown', items[(index + 1) % items.length]);
    }
    await press('ArrowUp', items[items.length - 1]);
    await press('Home', items[0]);
    await press('End', items[items.length - 1]);
}
