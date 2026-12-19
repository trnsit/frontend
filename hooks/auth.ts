'use client';

import { useState, useEffect } from 'react';

import { useRouter } from 'next/navigation';

import { getAccessToken } from '@/lib/api';

export const useRequireAuth = (): boolean => {
    const [hasToken, setHasToken] = useState<boolean>(false);

    const router = useRouter();

    useEffect(() => {
        const token = getAccessToken();

        if (!token) {
            router.replace('/login');

            return;
        }

        // A blank generic Promise object is created and resolved just to run the 'then' method
        // to run 'setHasToken(true)' as a microtask to avoid React flagging calling setState directly inside useEffect:
        Promise.resolve().then(() => setHasToken(true));

        // Promise.resolve() is just a built-in shortcut for: new Promise((resolve) => resolve()).
    }, [router]);

    return hasToken;
};
