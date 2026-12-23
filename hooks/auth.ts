'use client';

import { useState, useEffect } from 'react';

import { useRouter } from 'next/navigation';

import { getAccessToken, refreshAccessToken } from '@/lib/api';

export const useRequireAuth = (): boolean => {
    const [hasToken, setHasToken] = useState<boolean>(false);

    const router = useRouter();

    useEffect(() => {
        let active = true;

        const verify = async (): Promise<void> => {
            const token = getAccessToken();

            if (token) {
                if (active) {
                    setHasToken(true);
                }

                return;
            }

            const refreshed = await refreshAccessToken();

            if (!active) {
                return;
            }

            if (refreshed) {
                setHasToken(true);

                return;
            }

            router.replace('/login');
        };

        void verify();  // void - Run the async function w/o awaiting.

        // useEffect doesn't allow to have an awaited callback inside it,
        // because it always expect to return either nothing or a cleanup function.
        // That's why 'verify' is run using 'void'.

        return () => {
            active = false;
        };
    }, [router]);

    return hasToken;
};
