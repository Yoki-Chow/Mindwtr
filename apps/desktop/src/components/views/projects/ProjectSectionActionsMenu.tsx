import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Check, FileText, FolderInput, FolderPlus, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import { useRef, useState } from 'react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';

import { cn } from '../../../lib/utils';

type ProjectSectionActionsMenuProps = {
    sectionTitle: string;
    orientation: 'vertical' | 'horizontal';
    moreOptionsLabel: string;
    moveBackLabel: string;
    moveForwardLabel: string;
    notesLabel: string;
    editLabel: string;
    moveToProjectLabel?: string;
    convertToProjectLabel?: string;
    deleteLabel: string;
    canMoveBack: boolean;
    canMoveForward: boolean;
    readOnly: boolean;
    readOnlyHint?: string;
    notesActive: boolean;
    onMoveBack: () => void;
    onMoveForward: () => void;
    onToggleNotes: () => void;
    onRename: () => void;
    onMoveToProject?: () => void;
    onConvertToProject?: () => void;
    onDelete: () => void;

    flow?: {
        label: string;
        parallelLabel: string;
        sequentialLabel: string;
        isSequential: boolean;
        onChange: (isSequential: boolean) => void;
    };
};

const MENU_ITEM_CLASS = 'flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm text-foreground transition-colors hover:bg-muted focus:bg-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:cursor-not-allowed disabled:opacity-40';

export function ProjectSectionActionsMenu({
    sectionTitle,
    orientation,
    moreOptionsLabel,
    moveBackLabel,
    moveForwardLabel,
    notesLabel,
    editLabel,
    moveToProjectLabel,
    convertToProjectLabel,
    deleteLabel,
    canMoveBack,
    canMoveForward,
    readOnly,
    readOnlyHint,
    notesActive,
    onMoveBack,
    onMoveForward,
    onToggleNotes,
    onRename,
    onMoveToProject,
    onConvertToProject,
    onDelete,
    flow,
}: ProjectSectionActionsMenuProps) {
    const [open, setOpen] = useState(false);
    const closedByDismissRef = useRef(false);
    const triggerRef = useRef<HTMLButtonElement | null>(null);
    const MoveBackIcon = orientation === 'horizontal' ? ArrowLeft : ArrowUp;
    const MoveForwardIcon = orientation === 'horizontal' ? ArrowRight : ArrowDown;
    const triggerLabel = `${moreOptionsLabel}: ${sectionTitle}`;

    const runAction = (action: () => void) => {
        triggerRef.current?.focus();
        action();
    };

    return (
        <DropdownMenu.Root modal={false} open={open} onOpenChange={(next) => { if (next) closedByDismissRef.current = false; setOpen(next); }}>
            <DropdownMenu.Trigger asChild>
                <button
                    ref={triggerRef}
                    type="button"
                    aria-label={triggerLabel}
                    title={moreOptionsLabel}
                    className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                >
                    <MoreHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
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
                    className="z-50 min-w-[200px] overscroll-contain rounded-md border border-border bg-card p-1 shadow-lg max-h-[var(--radix-dropdown-menu-content-available-height)] overflow-y-auto"
                >
                    <DropdownMenu.Item
                        disabled={readOnly || !canMoveBack}
                        title={readOnly ? readOnlyHint : moveBackLabel}
                        aria-label={`${moveBackLabel}: ${sectionTitle}`}
                        onSelect={() => runAction(onMoveBack)}
                        className={MENU_ITEM_CLASS}
                    >
                        <MoveBackIcon className="h-4 w-4" aria-hidden="true" />
                        {moveBackLabel}
                    </DropdownMenu.Item>
                    <DropdownMenu.Item
                        disabled={readOnly || !canMoveForward}
                        title={readOnly ? readOnlyHint : moveForwardLabel}
                        aria-label={`${moveForwardLabel}: ${sectionTitle}`}
                        onSelect={() => runAction(onMoveForward)}
                        className={MENU_ITEM_CLASS}
                    >
                        <MoveForwardIcon className="h-4 w-4" aria-hidden="true" />
                        {moveForwardLabel}
                    </DropdownMenu.Item>
                    <DropdownMenu.Item
                        onSelect={() => runAction(onToggleNotes)}
                        className={cn(MENU_ITEM_CLASS, notesActive && 'text-primary')}
                    >
                        <FileText className="h-4 w-4" aria-hidden="true" />
                        {notesLabel}
                    </DropdownMenu.Item>
                    {flow && (
                        <div role="group" aria-label={flow.label}>
                            <div className="px-3 pb-1 pt-2 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                                {flow.label}
                            </div>
                            {([false, true] as const).map((sequential) => (
                                <DropdownMenu.Item
                                    key={sequential ? 'sequential' : 'parallel'}
                                    role="menuitemradio"
                                    aria-checked={flow.isSequential === sequential}
                                    onSelect={() => runAction(() => {
                                        if (flow.isSequential !== sequential) flow.onChange(sequential);
                                    })}
                                    disabled={readOnly}
                                    title={readOnly ? readOnlyHint : undefined}
                                    className={MENU_ITEM_CLASS}
                                >
                                    <Check
                                        className={cn('h-4 w-4', flow.isSequential !== sequential && 'invisible')}
                                        aria-hidden="true"
                                    />
                                    {sequential ? flow.sequentialLabel : flow.parallelLabel}
                                </DropdownMenu.Item>
                            ))}
                            <div className="my-1 border-t border-border/60" role="separator" />
                        </div>
                    )}
                    <DropdownMenu.Item
                        disabled={readOnly}
                        title={readOnly ? readOnlyHint : editLabel}
                        onSelect={() => runAction(onRename)}
                        className={MENU_ITEM_CLASS}
                    >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                        {editLabel}
                    </DropdownMenu.Item>
                    {onMoveToProject && moveToProjectLabel && (
                        <DropdownMenu.Item
                            disabled={readOnly}
                            title={readOnly ? readOnlyHint : moveToProjectLabel}
                            onSelect={() => runAction(onMoveToProject)}
                            className={MENU_ITEM_CLASS}
                        >
                            <FolderInput className="h-4 w-4" aria-hidden="true" />
                            {moveToProjectLabel}
                        </DropdownMenu.Item>
                    )}
                    {onConvertToProject && convertToProjectLabel && (
                        <DropdownMenu.Item
                            disabled={readOnly}
                            title={readOnly ? readOnlyHint : convertToProjectLabel}
                            onSelect={() => runAction(onConvertToProject)}
                            className={MENU_ITEM_CLASS}
                        >
                            <FolderPlus className="h-4 w-4" aria-hidden="true" />
                            {convertToProjectLabel}
                        </DropdownMenu.Item>
                    )}
                    <div className="my-1 border-t border-border/60" role="separator" />
                    <DropdownMenu.Item
                        disabled={readOnly}
                        title={readOnly ? readOnlyHint : deleteLabel}
                        onSelect={() => runAction(onDelete)}
                        className={`${MENU_ITEM_CLASS} text-destructive hover:bg-destructive/10 focus:bg-destructive/10`}
                    >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                        {deleteLabel}
                    </DropdownMenu.Item>
                </DropdownMenu.Content>
            </DropdownMenu.Portal>
        </DropdownMenu.Root>
    );
}
