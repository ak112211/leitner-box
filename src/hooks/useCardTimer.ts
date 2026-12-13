import { useState, useEffect, useRef, useCallback } from 'react';
const TIME_LIMIT = 15;
export function useCardTimer(enabled: boolean, onAnswer: (correct: boolean, timedOut: boolean) => void) {
    const [deadline] = useState(() => Date.now() + TIME_LIMIT * 1000);
    const [remaining, setRemaining] = useState(TIME_LIMIT);
    const submitted = useRef(false);
    const submit = useCallback((correct: boolean) => {
        if (submitted.current)
            return;
        const timedOut = enabled && Date.now() >= deadline;
        submitted.current = true;
        onAnswer(timedOut ? false : correct, timedOut);
    }, [enabled, deadline, onAnswer]);
    useEffect(() => {
        if (!enabled)
            return;
        function tick() { if (submitted.current)
            return; const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000)); setRemaining(seconds); if (seconds === 0)
            submit(false); }
        const interval = window.setInterval(tick, 100);
        document.addEventListener('visibilitychange', tick);
        window.addEventListener('focus', tick);
        return () => { window.clearInterval(interval); document.removeEventListener('visibilitychange', tick); window.removeEventListener('focus', tick); };
    }, [enabled, deadline, submit]);
    return { remaining, isWarning: enabled && remaining <= 5, submit };
}
