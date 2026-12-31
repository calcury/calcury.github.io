import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { HeartIcon } from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';
import { useMessages } from '@/lib/i18n/useMessages';
import { recall, remember } from '@/lib/storage';

// Likes are only remembered in the visitor's own browser; nothing is counted or sent.
const LIKED_STORAGE_KEY = 'prism-user-liked';
const LEGACY_LIKED_STORAGE_KEY = 'jiale-website-user-liked'; // used before v1.3.4

function ThanksBubble({ text }: { text: string }) {
    const ref = useRef<HTMLDivElement | null>(null);

    useLayoutEffect(() => {
        const el = ref.current;
        if (!el || typeof el.animate !== 'function') return;
        el.animate(
            [
                { opacity: 0, transform: 'translate(-50%, calc(-100% + 6px)) scale(0.9)' },
                { opacity: 1, transform: 'translate(-50%, calc(-100% - 10px)) scale(1)' },
            ],
            { duration: 260, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' },
        );
    }, []);

    return (
        <div
            ref={ref}
            style={{ transform: 'translate(-50%, calc(-100% - 10px))' }}
            className="absolute top-0 left-1/2 bg-accent text-on-accent px-4 py-2 rounded-lg text-sm font-medium shadow-lg whitespace-nowrap origin-bottom pointer-events-none"
        >
            {text} 😊
            <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-accent"></div>
        </div>
    );
}

export default function LikeButton() {
    const messages = useMessages();
    const [hasLiked, setHasLiked] = useState(false);
    const [showThanks, setShowThanks] = useState(false);
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const buttonRef = useRef<HTMLButtonElement | null>(null);

    useEffect(() => {
        if (recall(LEGACY_LIKED_STORAGE_KEY) === 'true') remember(LIKED_STORAGE_KEY, 'true');
        remember(LEGACY_LIKED_STORAGE_KEY);

        if (recall(LIKED_STORAGE_KEY) === 'true') setHasLiked(true);
        return () => {
            if (timerRef.current) clearTimeout(timerRef.current);
        };
    }, []);

    const handleLike = () => {
        const newLikedState = !hasLiked;
        setHasLiked(newLikedState);
        remember(LIKED_STORAGE_KEY, newLikedState ? 'true' : undefined);

        const el = buttonRef.current;
        if (el && typeof el.animate === 'function') {
            el.animate(
                [
                    { scale: 1 },
                    { scale: 0.92 },
                    { scale: 1.06 },
                    { scale: 1 },
                ],
                { duration: 280, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
            );
        }

        if (timerRef.current) clearTimeout(timerRef.current);
        if (newLikedState) {
            setShowThanks(true);
            timerRef.current = setTimeout(() => setShowThanks(false), 2000);
        } else {
            setShowThanks(false);
        }
    };

    return (
        <div className="flex justify-center">
            <div className="relative">
                <button
                    ref={buttonRef}
                    data-like-button=""
                    type="button"
                    onClick={handleLike}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-control-lg font-medium text-sm will-change-transform cursor-pointer ${hasLiked
                        ? 'bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-400'
                        : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-500 hover:bg-red-50 dark:hover:bg-red-950 hover:text-red-700 dark:hover:text-red-400'
                        }`}
                >
                    {hasLiked ? <HeartSolidIcon className="h-4 w-4" /> : <HeartIcon className="h-4 w-4" />}
                    <span>{hasLiked ? messages.profile.liked : messages.profile.like}</span>
                </button>

                {showThanks && <ThanksBubble text={messages.profile.thanks} />}
            </div>
        </div>
    );
}
