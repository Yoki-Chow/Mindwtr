import { useCallback, createContext, useContext, useEffect, useMemo, useRef, type KeyboardEvent, type ReactNode, type RefObject } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';

import { cn } from '../../lib/utils';
import { isImeComposing } from '../../lib/ime';
import { TaskEditorPaneContext } from '../Task/task-editor-pane-context';

const FOCUSABLE_SELECTOR = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

type EscapeBarrierRegistry = {
    register: () => void;
    unregister: () => void;
};

const EscapeBarrierContext = createContext<EscapeBarrierRegistry>({ register: () => undefined, unregister: () => undefined });

export function useEscapeBarrier(active: boolean): void {
    const { register, unregister } = useContext(EscapeBarrierContext);
    useEffect(() => {
        if (!active) return;
        register();
        return () => unregister();
    }, [active, register, unregister]);
}


export function getDialogFocusableElements(root: HTMLElement | null): HTMLElement[] {
    if (!root) return [];
    return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter((element) => (
        element.tabIndex >= 0
        && !element.hasAttribute('disabled')
        && element.getAttribute('aria-hidden') !== 'true'
    ));
}

export type DialogProps = {
    onClose: () => void;

    labelledBy?: string;
    describedBy?: string;
    label?: string;

    placement?: 'center' | 'top';
    overlayClassName?: string;
    panelClassName?: string;
    closeOnBackdrop?: boolean;
    closeOnEscape?: boolean;
    panelRef?: RefObject<HTMLDivElement | null>;

    onKeyDown?: (event: KeyboardEvent<HTMLDivElement>) => void;
    children: ReactNode;
};

function proxyKeyEvent(event: globalThis.KeyboardEvent, panelNode: HTMLElement | null): KeyboardEvent<HTMLDivElement> {
    return new Proxy(event, {
        get(target, property, receiver) {
            if (property === 'currentTarget') return panelNode ?? Reflect.get(target, property, receiver);
            const value = Reflect.get(target, property, receiver);
            return typeof value === 'function' ? value.bind(target) : value;
        },
    }) as unknown as KeyboardEvent<HTMLDivElement>;
}


export function Dialog({
    onClose,
    labelledBy,
    describedBy,
    label,
    placement = 'center',
    overlayClassName,
    panelClassName,
    closeOnBackdrop = true,
    closeOnEscape = true,
    panelRef,
    onKeyDown,
    children,
}: DialogProps) {
    const fallbackPanelRef = useRef<HTMLDivElement | null>(null);
    const panel = panelRef ?? fallbackPanelRef;
    const didMountFocusRef = useRef(false);
    const openedAtRef = useRef(0);

    const returnFocusTarget = useRef<HTMLElement | null | undefined>(undefined);
    if (returnFocusTarget.current === undefined) {
        returnFocusTarget.current = typeof document !== 'undefined' && document.activeElement instanceof HTMLElement
            ? document.activeElement
            : null;
    }

    const handlePanelRef = useCallback((node: HTMLDivElement | null) => {
        panel.current = node;
        if (node) {
            if (!didMountFocusRef.current) {
                didMountFocusRef.current = true;
                if (!node.contains(document.activeElement)) {
                    node.focus();
                }
            }
            openedAtRef.current = Date.now();
        }
    }, [panel]);

    useEffect(() => {
        const mountedPanel = panel.current;
        return () => {


            if (mountedPanel?.isConnected) return;
            if (returnFocusTarget.current?.isConnected) {
                returnFocusTarget.current.focus();
            }
        };
    }, [panel]);

    const latestPropsRef = useRef({ onKeyDown, closeOnEscape });
    latestPropsRef.current = { onKeyDown, closeOnEscape };

    const barrierCountRef = useRef(0);
    const barrier = useMemo(() => ({
        register: () => { barrierCountRef.current += 1; },
        unregister: () => { barrierCountRef.current -= 1; },
    }), []);

    const handleEscapeKeyDown = (event: globalThis.KeyboardEvent) => {
        if (isImeComposing(event)) {
            event.preventDefault();
            return;
        }
        if (barrierCountRef.current > 0) {
            event.preventDefault();
            return;
        }
        const { onKeyDown: userKeyDown, closeOnEscape: closable } = latestPropsRef.current;
        if (userKeyDown) {
            userKeyDown(proxyKeyEvent(event, panel.current));
            if (event.defaultPrevented) return;
        }
        if (!closable) {
            event.preventDefault();
            return;
        }
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (isImeComposing(event)) return;
        if (event.key === 'Escape') return;

        onKeyDown?.(event);

        if (event.defaultPrevented) return;
        if (event.key !== 'Tab') return;

        const focusable = getDialogFocusableElements(panel.current);
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement as HTMLElement | null;

        if (!active || !focusable.includes(active)) {
            event.preventDefault();
            first.focus();
            return;
        }
        if (event.shiftKey && active === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && active === last) {
            event.preventDefault();
            first.focus();
        }
    };

    return (
        <DialogPrimitive.Root
            modal={false}
            open
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
        >
            <DialogPrimitive.Portal>
                <div
                    role="presentation"
                    className={cn(
                        'fixed inset-0 z-50 flex justify-center bg-black/50',
                        placement === 'center' ? 'items-center' : 'items-start',
                        overlayClassName,
                    )}
                >
                    <DialogPrimitive.Content
                        ref={handlePanelRef}
                        tabIndex={-1}
                        aria-modal="true"
                        {...(labelledBy ? { 'aria-labelledby': labelledBy } : {})}
                        {...(describedBy ? { 'aria-describedby': describedBy } : {})}
                        className={cn(
                            'flex w-full max-w-md max-h-[85vh] flex-col overflow-hidden rounded-xl border bg-popover text-popover-foreground shadow-2xl',
                            panelClassName,
                        )}
                        onKeyDown={handleKeyDown}
                        onEscapeKeyDown={handleEscapeKeyDown}
                        onFocusOutside={(event) => event.preventDefault()}
                        onInteractOutside={(event) => {
                            const originalEvent = event.detail.originalEvent;
                            const target = originalEvent.target instanceof Element ? originalEvent.target : null;
                            if (!closeOnBackdrop
                                || (originalEvent instanceof PointerEvent && originalEvent.detail > 1)
                                || target?.closest('[role="dialog"]')
                                || Date.now() - openedAtRef.current < 250) {
                                event.preventDefault();
                            }
                        }}
                        onOpenAutoFocus={(event) => event.preventDefault()}
                    >
                        {label ? <DialogPrimitive.Title className="sr-only">{label}</DialogPrimitive.Title> : null}
                        <EscapeBarrierContext.Provider value={barrier}>
                            <TaskEditorPaneContext.Provider value={false}>{children}</TaskEditorPaneContext.Provider>
                        </EscapeBarrierContext.Provider>
                    </DialogPrimitive.Content>
                </div>
            </DialogPrimitive.Portal>
        </DialogPrimitive.Root>
    );
}

type DialogSectionProps = {
    className?: string;
    children: ReactNode;
};


export function DialogHeader({ className, children }: DialogSectionProps) {
    return <div className={cn('shrink-0', className)}>{children}</div>;
}


export function DialogBody({ className, children }: DialogSectionProps) {
    return <div className={cn('min-h-0 overflow-y-auto', className)}>{children}</div>;
}


export function DialogFooter({ className, children }: DialogSectionProps) {
    return <div className={cn('shrink-0', className)}>{children}</div>;
}
