import { useState } from 'react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { Check, ChevronDown, FolderOpen } from 'lucide-react';

import { useLanguage } from '../../contexts/language-context';
import { cn } from '../../lib/utils';
import { useWorkspaces } from './use-workspaces';

function ColorDot({ color }: { color: string | null }) {
    return (
        <span
            className={cn('inline-block h-2 w-2 shrink-0 rounded-full', !color && 'bg-muted-foreground/40')}
            style={color ? { backgroundColor: color } : undefined}
            aria-hidden="true"
        />
    );
}


export function SidebarWorkspaceSwitcher({ collapsed = false }: { collapsed?: boolean }) {
    const { t } = useLanguage();
    const { list, nameOf, requestSwitch, confirmModal, switching } = useWorkspaces();
    const [open, setOpen] = useState(false);

    if (!list || list.workspaces.length < 2) return null;
    const active = list.workspaces.find((workspace) => workspace.id === list.activeId) ?? list.workspaces[0];
    const activeName = nameOf(active);
    const label = `${t('workspaces.switcherLabel')}: ${activeName}`;

    return (
        <div className="relative mb-1.5" data-workspace-switcher>
            <DropdownMenu.Root modal={false} open={open} onOpenChange={setOpen}>
                <DropdownMenu.Trigger asChild>
                    <button
                        type="button"
                        disabled={switching}
                        className={cn(
                            'flex items-center gap-2 rounded-lg border-none bg-muted/40 text-[13px] text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40',
                            collapsed
                                ? 'h-10 w-10 justify-center hover:bg-accent hover:text-accent-foreground'
                                : 'h-9 w-full justify-between px-3',
                        )}
                        aria-label={label}
                        title={label}
                    >
                        {collapsed ? (
                            <span className="relative">
                                <FolderOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
                                <span className="absolute -right-1.5 -top-1.5">
                                    <ColorDot color={active.color} />
                                </span>
                            </span>
                        ) : (
                            <>
                                <span className="flex min-w-0 items-center gap-2">
                                    <ColorDot color={active.color} />
                                    <span className="truncate">{activeName}</span>
                                </span>
                                <ChevronDown className="h-3.5 w-3.5 shrink-0 opacity-70" />
                            </>
                        )}
                    </button>
                </DropdownMenu.Trigger>
                <DropdownMenu.Portal>
                    <DropdownMenu.Content
                        aria-label={t('workspaces.switcherLabel')}
                        loop
                        side={collapsed ? 'right' : 'top'}
                        align={collapsed ? 'end' : 'start'}
                        sideOffset={collapsed ? 8 : 4}
                        className={cn(
                            'z-20 rounded-lg border border-border bg-popover p-1 shadow-lg',
                            collapsed ? 'w-52' : 'w-[var(--radix-dropdown-menu-trigger-width)]',
                        )}
                    >
                        <DropdownMenu.RadioGroup value={list.activeId}>
                            {list.workspaces.map((workspace) => {
                                const isActive = workspace.id === list.activeId;
                                return (
                                    <DropdownMenu.RadioItem
                                        key={workspace.id}
                                        value={workspace.id}
                                        onSelect={() => {
                                            void requestSwitch(workspace);
                                        }}
                                        className={cn(
                                            'flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-xs text-foreground hover:bg-muted/50',
                                            isActive && 'bg-muted/70',
                                        )}
                                    >
                                        <span className="flex min-w-0 items-center gap-2">
                                            <ColorDot color={workspace.color} />
                                            <span className="truncate">{nameOf(workspace)}</span>
                                        </span>
                                        <Check className={cn('h-3.5 w-3.5 shrink-0', isActive ? 'opacity-100' : 'opacity-0')} />
                                    </DropdownMenu.RadioItem>
                                );
                            })}
                        </DropdownMenu.RadioGroup>
                    </DropdownMenu.Content>
                </DropdownMenu.Portal>
            </DropdownMenu.Root>
            {confirmModal}
        </div>
    );
}
