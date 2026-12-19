'use client';

import { useState, useEffect } from 'react';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { AlertCircle } from 'lucide-react';

import { saveAccessToken } from '@/lib/api';

const LoginSuccessPage = (): React.ReactNode => {
    const [error, setError] = useState<string>('');

    const router = useRouter();

    useEffect(() => {
        const token = new URLSearchParams(window.location.search).get('token');

        if (!token) {
            Promise.resolve().then(() => {
                setError('No authentication token was returned.');
            });

            return;
        }

        saveAccessToken(token);

        router.replace('/profile');
    }, [router]);

    return (
        <>
            <div className='bg-white text-zinc-900'>
                {error ?
                    <>
                        <AlertCircle size={32} className='text-red-500 mx-auto' />
                        <p>{error}</p>
                        <Link href='/login'>Login</Link>
                    </>
                : <p>Completing authentication...</p>}
            </div>
        </>
    );
};

export default LoginSuccessPage;
