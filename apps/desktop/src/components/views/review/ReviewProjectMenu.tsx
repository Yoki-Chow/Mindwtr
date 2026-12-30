import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { Check, Clock, MoreHorizontal, Pencil } from 'lucide-react';
import { useRef, useState } from 'react';
import type { Area, Project } from '@mindwtr/core';

import { useLanguage } from '../../../contexts/language-context';
import { cn } from '../../../lib/utils';

type ReviewProjectMenuProps = {
    project: Project;
    areas: readonly Area[];
    onRename: () => void;
    onMoveToSomeday: () => void;
    onAreaChange: (areaId: string | undefined) => void;
};

const MENU_ITEM_CLASS = 'flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm text-foreground transition-colors hover:bg-muted focus:bg-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40';

export function ReviewProjectMenu({ project, areas, onRename, onMoveToSomeday, onAreaChange }: ReviewProjectMenuProps) {
    const { t } = useLanguage();
    const [open, setOpen] = useState(false);
    const closedByDismissRef = useRef(false);
    const currentAreaId = areas.some((area) => area.id === project.areaId) ? project.areaId : undefined;

    return (
        <DropdownMenu.Root modal={false} open={open} onOpenChange={(next) => { if (next) closedByDismissRef.current = false; setOpen(next); }}>
            <DropdownMenu.Trigger asChild>
                <button
                    type="button"
                    data-review-project-menu={project.id}
                    aria-label={`${t('common.more')}: ${project.title}`}
                    title={t('common.more')}
                    className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                >
                    <MoreHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
                <DropdownMenu.Content
                    aria-label={project.title}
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
                    className="z-50 min-w-[200px] max-w-xs overscroll-contain rounded-md border border-border bg-card p-1 shadow-lg max-h-[var(--radix-dropdown-menu-content-available-height)] overflow-y-auto"
                >
                    <DropdownMenu.Item onSelect={onRename} className={MENU_ITEM_CLASS}>
                        <Pencil className="h-4 w-4 shrink-0" aria-hidden="true" />
                        {t('common.rename')}
                    </DropdownMenu.Item>
                    <DropdownMenu.Item onSelect={onMoveToSomeday} className={MENU_ITEM_CLASS}>
                        <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
                        {t('review.aiAction.someday')}
                    </DropdownMenu.Item>
                    <div className="my-1 border-t border-border/60" role="separator" />
                    <div role="group" aria-label={t('projects.areaLabel')}>
                        <div className="px-3 pb-1 pt-2 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                            {t('projects.areaLabel')}
                        </div>
                        <DropdownMenu.RadioGroup value={currentAreaId ?? ''}>
                            {[{ id: undefined, name: t('projects.noArea') }, ...areas].map((area) => (
                                <DropdownMenu.RadioItem
                                    key={area.id ?? ''}
                                    value={area.id ?? ''}
                                    onSelect={() => {
                                        if (area.id !== currentAreaId) onAreaChange(area.id);
                                    }}
                                    className={MENU_ITEM_CLASS}
                                >
                                    <Check className={cn('h-4 w-4 shrink-0', area.id !== currentAreaId && 'invisible')} aria-hidden="true" />
                                    <span className="min-w-0 break-words">{area.name}</span>
                                </DropdownMenu.RadioItem>
                            ))}
                        </DropdownMenu.RadioGroup>
                    </div>
                </DropdownMenu.Content>
            </DropdownMenu.Portal>
        </DropdownMenu.Root>
    );
}
