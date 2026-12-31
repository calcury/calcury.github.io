import { useState } from 'react';
import { FunnelIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { Markdown, useLocale, type SectionProps } from '@/custom';
import { usePaperChoice } from '@/components/publications/usePaperChoice';
import { useMessages } from '@/lib/i18n/useMessages';
import { everything, type PaperFilter } from '@/lib/paperList';
import { usePage } from '@/page-context';

const paperFilters: PaperFilter[] = ['search', 'year', 'type', 'keywords'];
const blogFilters: PaperFilter[] = ['search', 'keywords'];
const field = 'w-full rounded-control-lg border border-neutral-200 bg-surface px-3 py-2 text-primary focus-visible:ring-2 focus-visible:ring-accent';

export default function LookingAhead({ props, content }: SectionProps<{ blog?: boolean }>) {
    const { blog, publications } = useMessages();
    const isChinese = useLocale().startsWith('zh');
    const { path } = usePage();
    const [choice, change] = usePaperChoice(props.blog ? blogFilters : paperFilters, path !== '/');
    const [expanded, setExpanded] = useState<boolean>();
    const hasFilters = Boolean(choice.year || choice.type || choice.keyword.trim());
    const showFilters = expanded ?? hasFilters;
    const searching = Boolean(choice.query.trim()) || hasFilters;
    const search = props.blog ? blog.search : publications.searchPlaceholder;

    return (
        <div className="space-y-6">
            <div role="search" className="space-y-4">
                <div className="flex gap-3">
                    <div className="relative min-w-0 flex-1">
                        <MagnifyingGlassIcon aria-hidden="true" className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-500" />
                        <input
                            type="search" aria-label={search} placeholder={search}
                            className={field + ' pl-10'} value={choice.query}
                            onChange={event => change({ query: event.target.value })}
                        />
                    </div>
                    <button
                        type="button" aria-expanded={showFilters} onClick={() => setExpanded(!showFilters)}
                        className="flex items-center gap-2 rounded-control-lg border border-neutral-200 bg-surface px-4 text-neutral-600 hover:border-accent hover:text-accent aria-expanded:border-accent aria-expanded:text-accent"
                    >
                        <FunnelIcon aria-hidden="true" className="h-5 w-5" />
                        {publications.filters}
                    </button>
                </div>
                {showFilters && (
                    <div className="flex flex-wrap gap-4 rounded-lg border border-neutral-200 bg-neutral-50 p-4 text-sm dark:bg-neutral-800/50">
                        {!props.blog && (
                            <>
                                <label className="flex-1 space-y-2">
                                    <span>{publications.year}</span>
                                    <input type="text" inputMode="numeric" maxLength={4} placeholder={isChinese ? '全部' : 'All'}
                                        className={field} value={choice.year}
                                        onChange={event => change({ year: event.target.value.replace(/\D/g, '') })} />
                                </label>
                                <label className="flex-1 space-y-2">
                                    <span>{publications.type}</span>
                                    <select className={field} value={choice.type} onChange={event => change({ type: event.target.value })}>
                                        <option value="">{isChinese ? '全部' : 'All'}</option>
                                        {Object.entries(publications.types).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
                                    </select>
                                </label>
                            </>
                        )}
                        <label className="flex-1 space-y-2">
                            <span>{props.blog ? blog.tag : publications.keywords}</span>
                            <input className={field} value={choice.keyword} onChange={event => change({ keyword: event.target.value })} />
                        </label>
                    </div>
                )}
            </div>
            <div role="status">
                {searching ? (
                    <div className="space-y-3 py-8 text-center text-neutral-500">
                        <p>{props.blog ? blog.noResults : publications.noResults}</p>
                        <button type="button" className="text-accent hover:underline" onClick={() => change(everything)}>
                            {isChinese ? '清空搜索和筛选' : 'Clear search and filters'}
                        </button>
                    </div>
                ) : content && <Markdown content={content} className="leading-relaxed text-neutral-700" />}
            </div>
        </div>
    );
}
