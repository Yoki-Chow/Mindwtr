import { ArrowDownWideNarrow, Check, CheckCircle2, Columns3, MoreHorizontal, Plus } from 'lucide-react';
import { useRef, useState } from 'react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';

type ProjectTaskToolbarMenuProps = {
    triggerLabel: string;
    columnsLabel: string;
    columnsLayout: boolean;
    showColumns: boolean;
    onToggleColumns: () => void;
    completedLabel: string;
    showCompletedTasks: boolean;
    completedTaskCount: number;
    showCompletedControl: boolean;
    onToggleShowCompletedTasks: () => void;
    addSectionLabel: string;
    showAddSection: boolean;
    onAddSection: () => void;
    saveSortLabel: string;
    showSaveSort: boolean;
    onSaveSort: () => void;
};

const MENU_ITEM_CLASS = 'flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm text-foreground transition-colors hover:bg-muted focus:bg-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40';

export function ProjectTaskToolbarMenu({
    triggerLabel,
    columnsLabel,
    columnsLayout,
    showColumns,
    onToggleColumns,
    completedLabel,
    showCompletedTasks,
    completedTaskCount,
    showCompletedControl,
    onToggleShowCompletedTasks,
    addSectionLabel,
    showAddSection,
    onAddSection,
    saveSortLabel,
    showSaveSort,
    onSaveSort,
}: ProjectTaskToolbarMenuProps) {
    const [open, setOpen] = useState(false);
    const closedByDismissRef = useRef(false);
    const triggerRef = useRef<HTMLButtonElement | null>(null);

    const runAction = (action: () => void) => {
        triggerRef.current?.focus();
        action();
    };

    if (!showColumns && !showCompletedControl && !showAddSection && !showSaveSort) return null;

    return (
        <DropdownMenu.Root modal={false} open={open} onOpenChange={(next) => { if (next) closedByDismissRef.current = false; setOpen(next); }}>
            <DropdownMenu.Trigger asChild>
                <button
                    ref={triggerRef}
                    type="button"
                    aria-label={triggerLabel}
                    title={triggerLabel}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-background text-muted-foreground transition-colors hover:bg-muted/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                >
                    <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                </button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
                <DropdownMenu.Content
                    loop
                    side="bottom"
                    align="end"
                    sideOffset={4}
                    collisionPadding={8}
                    onEscapeKeyDown={() => { closedByDismissRef.current = true; }}
                    onPointerDownOutside={() => { closedByDismissRef.current = true; }}
                    onFocusOutside={() => { closedByDismissRef.current = true; }}
                    onCloseAutoFocus={(event) => {
                        if (!closedByDismissRef.current) event.preventDefault();
                    }}
                    className="z-50 min-w-[210px] overscroll-contain rounded-md border border-border bg-card p-1 shadow-lg max-h-[var(--radix-dropdown-menu-content-available-height)] overflow-y-auto"
                >
                    {showColumns && (
                        <DropdownMenu.CheckboxItem
                            checked={columnsLayout}
                            onSelect={() => runAction(onToggleColumns)}
                            data-project-layout-toggle
                            className={MENU_ITEM_CLASS}
                        >
                            <Columns3 className="h-4 w-4" aria-hidden="true" />
                            <span className="flex-1">{columnsLabel}</span>
                            {columnsLayout && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                        </DropdownMenu.CheckboxItem>
                    )}
                    {showCompletedControl && (
                        <DropdownMenu.CheckboxItem
                            checked={showCompletedTasks}
                            onSelect={() => runAction(onToggleShowCompletedTasks)}
                            className={MENU_ITEM_CLASS}
                        >
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                            <span className="flex-1">{completedLabel}</span>
                            {!showCompletedTasks && completedTaskCount > 0 && (
                                <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
                                    {completedTaskCount}
                                </span>
                            )}
                            {showCompletedTasks && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                        </DropdownMenu.CheckboxItem>
                    )}
                    {showSaveSort && (
                        <>
                            {(showColumns || showCompletedControl) && <div className="my-1 border-t border-border/60" role="separator" />}
                            <DropdownMenu.Item
                                data-project-save-sort
                                onSelect={() => runAction(onSaveSort)}
                                className={MENU_ITEM_CLASS}
                            >
                                <ArrowDownWideNarrow className="h-4 w-4" aria-hidden="true" />
                                {saveSortLabel}
                            </DropdownMenu.Item>
                        </>
                    )}
                    {showAddSection && (
                        <>
                            {(showColumns || showCompletedControl || showSaveSort) && <div className="my-1 border-t border-border/60" role="separator" />}
                            <DropdownMenu.Item
                                onSelect={() => runAction(onAddSection)}
                                className={MENU_ITEM_CLASS}
                            >
                                <Plus className="h-4 w-4" aria-hidden="true" />
                                {addSectionLabel}
                            </DropdownMenu.Item>
                        </>
                    )}
                </DropdownMenu.Content>
            </DropdownMenu.Portal>
        </DropdownMenu.Root>
    );
}
