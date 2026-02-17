/**
 * Custom hook for auto-refresh/polling data
 */
import { useEffect, useRef, useState } from 'react';

export const usePolling = (callback, interval = 5000, dependencies = []) => {
    const savedCallback = useRef();
    const [isPolling, setIsPolling] = useState(true);

    // Remember the latest callback
    useEffect(() => {
        savedCallback.current = callback;
    }, [callback]);

    // Set up the interval
    useEffect(() => {
        function tick() {
            if (savedCallback.current && isPolling) {
                savedCallback.current();
            }
        }

        if (isPolling && interval !== null) {
            const id = setInterval(tick, interval);
            return () => clearInterval(id);
        }
    }, [interval, isPolling, ...dependencies]);

    return { isPolling, setIsPolling };
};
