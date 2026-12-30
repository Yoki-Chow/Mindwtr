import { useState } from 'react';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import { Archive, CheckSquare } from 'lucide-react';

import { useLanguage } from '../../contexts/language-context';
import { cn } from '../../lib/utils';
import { ArchiveView } from './ArchiveView';
import { ListView } from './ListView';
import { ViewHeaderActionsTarget } from './list/ViewHeaderActions';

export type HistoryTab = 'done' | 'archived';

type HistoryViewProps = {
    selectedTab: HistoryTab;
    onSelectTab: (tab: HistoryTab) => void;
};

export function HistoryView({ selectedTab, onSelectTab }: HistoryViewProps) {
    const { t } = useLanguage();
    const [toolbarTarget, setToolbarTarget] = useState<HTMLDivElement | null>(null);
    const tabs = [
        { id: 'done' as const, label: t('nav.done'), icon: CheckSquare },
        { id: 'archived' as const, label: t('nav.archived'), icon: Archive },
    ];

    return (
        <ViewHeaderActionsTarget.Provider value={toolbarTarget}>
            <TabsPrimitive.Root
                value={selectedTab}
                onValueChange={(value) => onSelectTab(value as HistoryTab)}
                className="space-y-4"
            >
                <div className="flex flex-wrap items-center justify-between gap-3" data-history-header>
                    <TabsPrimitive.List
                        aria-label={t('nav.history')}
                        className="inline-flex rounded-lg border border-border bg-muted/30 p-1"
                    >
                        {tabs.map((tab) => {
                            const selected = selectedTab === tab.id;
                            const Icon = tab.icon;
                            return (
                                <TabsPrimitive.Trigger
                                    key={tab.id}
                                    value={tab.id}
                                    className={cn(
                                        'inline-flex h-9 items-center gap-2 rounded-md px-3 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 motion-reduce:transition-none',
                                        selected
                                            ? 'bg-background text-foreground shadow-sm'
                                            : 'text-muted-foreground hover:text-foreground',
                                    )}
                                >
                                    <Icon className="h-4 w-4" aria-hidden="true" />
                                    {tab.label}
                                </TabsPrimitive.Trigger>
                            );
                        })}
                    </TabsPrimitive.List>
                    <div ref={setToolbarTarget} className="min-w-0 max-w-full" data-history-toolbar />
                </div>
                <TabsPrimitive.Content value="done">
                    <ListView title={t('list.done')} statusFilter="done" />
                </TabsPrimitive.Content>
                <TabsPrimitive.Content value="archived">
                    <ArchiveView />
                </TabsPrimitive.Content>
            </TabsPrimitive.Root>
        </ViewHeaderActionsTarget.Provider>
    );
}
