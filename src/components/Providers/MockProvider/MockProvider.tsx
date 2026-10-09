'use client';
import { useEffect, useState } from 'react';

export const MockProvider = ({ children }: { children: React.ReactNode }) => {
    const [ready, setReady] = useState(process.env.NODE_ENV !== 'development');

    useEffect(() => {
        if (process.env.NODE_ENV !== 'development') return;
        import('../../../mocks/browser')
            .then(({ worker }) => worker.start({ onUnhandledRequest: 'warn' }))
            .then(() => setReady(true));
    }, []);

    if (!ready) return null;

    return <>{children}</>;
};
