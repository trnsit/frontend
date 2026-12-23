'use client';

import { useState, useEffect } from 'react';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { AlertCircle, Loader2 } from 'lucide-react';

import { saveAccessToken } from '@/lib/api';

const LoginSuccessPage = (): React.ReactNode => {
    const [error, setError] = useState<string>('');

    const router = useRouter();

    useEffect(() => {
        const token = new URLSearchParams(window.location.search).get('token');

        if (!token) {
            // A blank generic Promise object is created and resolved just to run the 'then' method
            // to run 'setError(...)' as a microtask to avoid React flagging calling setState directly inside useEffect:
            Promise.resolve().then(() => {
                setError('No authentication token was returned.');
            });

            // Promise.resolve() is just a built-in shortcut for: new Promise((resolve) => resolve()).

            return;
        }

        saveAccessToken(token);

        router.replace('/repositories');
    }, [router]);

    return (
        <main className='min-h-screen bg-canvas text-ink flex items-center justify-center px-4'>
            <div className='w-full max-w-sm bg-panel border border-hairline rounded-md p-6 text-center space-y-3'>
                {error ? (
                    <>
                        <AlertCircle size={24} className='text-danger mx-auto' />
                        <p className='font-mono text-xs text-danger'>{error}</p>
                        <Link
                            href='/login'
                            className='inline-block text-xs font-medium text-amber hover:underline'
                        >
                            Return to Sign In
                        </Link>
                    </>
                ) : (
                    <div className='flex items-center justify-center gap-2 font-mono text-xs text-muted'>
                        <Loader2 size={14} className='animate-spin text-amber' />
                        Completing authentication...
                    </div>
                )}
            </div>
        </main>
    );
};

export default LoginSuccessPage;
