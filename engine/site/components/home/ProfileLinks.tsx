import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import ContentLink from '@/components/ui/ContentLink';
import Icon from '@/components/ui/Icon';
import { useMessages } from '@/lib/i18n/useMessages';
import { shows } from '@/lib/origin';
import { cn } from '@/lib/utils';
import type { ProfileLink } from '@/types/blocks';

const idle = 'text-neutral-600 dark:text-neutral-500 hover:text-accent';
/** Between a bubble and the edge of the window */
const MARGIN = 8;

/** The icon, or the name of the link if it has none. */
function Sign({ link }: { link: ProfileLink }) {
    return link.icon ? <Icon icon={link.icon} className="h-5 w-5" /> : <span className="block text-center text-sm font-medium [overflow-wrap:anywhere]">{link.label}</span>;
}

/** Browsers only offer the clipboard on pages with https. */
function CopyButton({ text }: { text: string }) {
    const messages = useMessages();
    const [copied, setCopied] = useState(false);

    return (
        <button
            type="button"
            onClick={() => navigator.clipboard.writeText(text).then(() => setCopied(true), () => {})}
            className="bg-(--bubble-button) hover:bg-(--bubble-button-hover) text-(--on-bubble-button) px-3 py-1 rounded-md text-xs font-medium transition-colors duration-200"
        >
            {copied ? messages.common.copied : messages.common.copyToClipboard}
        </button>
    );
}

interface BubbleProps {
    link: ProfileLink;
}

/** What a link says about itself, such as an address, with a button to open or copy it. */
function Bubble({ link: { label, heading = label, detail = [], url, icon, action } }: BubbleProps) {
    const messages = useMessages();
    const bubbleRef = useRef<HTMLDivElement | null>(null);
    // How far the bubble moves to the side to stay in the window
    const [shift, setShift] = useState(0);
    const measure = useCallback((bubble: HTMLDivElement | null) => {
        bubbleRef.current = bubble;
        if (!bubble) return;
        const iconRect = bubble.parentElement!.getBoundingClientRect();
        const left = iconRect.left + (iconRect.width - bubble.offsetWidth) / 2;
        const right = document.documentElement.clientWidth - left - bubble.offsetWidth;
        setShift(Math.max(MARGIN - left, 0) || Math.min(right - MARGIN, 0));
    }, []);

    useLayoutEffect(() => {
        const el = bubbleRef.current;
        if (!el || typeof el.animate !== 'function') return;
        el.animate(
            [
                { opacity: 0, transform: 'translate(-50%, calc(-100% + 6px)) scale(0.92)' },
                { opacity: 1, transform: 'translate(-50%, calc(-100% - 10px)) scale(1)' },
            ],
            { duration: 240, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' },
        );
    }, []);

    return (
        <div
            ref={measure}
            style={{ marginLeft: shift, transform: 'translate(-50%, calc(-100% - 10px))' }}
            className="absolute top-0 left-1/2 z-20 bg-(--bubble) text-(--on-bubble) px-4 py-3 rounded-lg text-sm font-medium shadow-lg w-max max-w-[calc(100vw-2rem)] text-center origin-bottom"
        >
            <div className="flex items-center justify-center space-x-2 mb-1">
                <p className="font-semibold">{heading}</p>
            </div>
            {detail.map((line, index) => <p key={index} className="break-words">{line}</p>)}
            <div className="mt-2">
                {url ? (
                    <ContentLink
                        href={url}
                        className="inline-flex items-center justify-center space-x-2 bg-(--bubble-button) hover:bg-(--bubble-button-hover) text-(--on-bubble-button) px-3 py-1 rounded-md text-xs font-medium transition-colors duration-200"
                    >
                        {icon && <Icon icon={icon} className="h-4 w-4" />}
                        <span>{action ?? messages.profile.open}</span>
                    </ContentLink>
                ) : !action && navigator.clipboard && <CopyButton text={detail.join('\n')} />}
            </div>
            <div style={{ marginLeft: -shift }} className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-(--bubble)" />
        </div>
    );
}

/** The row of icons under the name. Those that have something to say open on click, and close on outside click or Escape. */
export default function ProfileLinks({ links }: { links: ProfileLink[] }) {
    const [pinned, setPinned] = useState<number | null>(null);
    const barRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (pinned === null) return;
        const onPointerDown = (event: PointerEvent) => {
            if (!barRef.current?.contains(event.target as Node)) setPinned(null);
        };
        document.addEventListener('pointerdown', onPointerDown);
        return () => document.removeEventListener('pointerdown', onPointerDown);
    }, [pinned]);

    if (links.length === 0) return null;

    return (
        <div
            ref={barRef}
            // As far apart as one row allows
            style={{ columnGap: `clamp(0.125rem, calc((100% - ${links.length} * var(--spacing) * 9) / ${links.length}), 1rem)` }}
            className="flex flex-wrap items-center justify-center gap-y-2 mb-6 relative"
            onKeyDown={(event) => event.key === 'Escape' && setPinned(null)}
        >
            {links.map((link, index) => {
                if (!link.detail && link.url) {
                    return (
                        <ContentLink
                            key={index}
                            {...shows(link)}
                            data-profile-icon=""
                            href={link.url}
                            aria-label={link.label}
                            title={link.label}
                            className={cn('p-2 will-change-transform transition-colors duration-200', idle)}
                        >
                            <Sign link={link} />
                        </ContentLink>
                    );
                }

                const isOpen = pinned === index;

                return (
                    <div key={index} {...shows(link)} className="relative">
                        <button
                            {...shows(link)}
                            data-profile-icon=""
                            type="button"
                            onClick={() => setPinned(isOpen ? null : index)}
                            className={cn('block p-2 will-change-transform transition-colors duration-200 cursor-pointer', isOpen ? 'text-accent' : idle)}
                            aria-label={link.label}
                            aria-expanded={isOpen}
                        >
                            <Sign link={link} />
                        </button>
                        {isOpen && <Bubble link={link} />}
                    </div>
                );
            })}
        </div>
    );
}
