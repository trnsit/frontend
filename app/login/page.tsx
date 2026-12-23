'use client';

import { useState } from 'react';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { Eye, EyeOff, Loader2 } from 'lucide-react';

import apiRequest, { saveAccessToken } from '@/lib/api';

import Logo from '@/components/Logo';

interface TokenResponse {
    access_token: string;
    token_type: string;
}

const LoginPage = (): React.ReactNode => {
    const [email, setEmail] = useState<string>('');
    const [password, setPassword] = useState<string>('');

    const [error, setError] = useState<string>('');

    const [showPassword, setShowPassword] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(false);

    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent): Promise<void> => {
        e.preventDefault();

        setError('');
        setIsLoading(true);

        try {
            const response = await apiRequest<TokenResponse>('/login', {
                method: 'POST',
                body: JSON.stringify({
                    email: email.trim(),
                    password: password
                })
            });

            saveAccessToken(response.access_token);

            router.push('/repositories');
        }

        catch (err) {
            setError(err instanceof Error ? err.message : 'Invalid credentials. Please try again.');
        }

        finally {
            setIsLoading(false);
        }
    };

    const handleOAuth = async (provider: 'google' | 'github'): Promise<void> => {
        setError('');
        setIsLoading(true);

        try {
            const data = await apiRequest<{ url: string }>(`/auth/${provider}/login`);

            window.location.href = data.url;
        }

        catch (err) {
            setError(err instanceof Error ? err.message : `Failed to start ${provider} login.`);

            setIsLoading(false);
        }
    };

    return (
        <div className='min-h-screen bg-canvas text-ink flex flex-col items-center justify-center px-4 py-12'>
            <div className='w-full max-w-sm bg-panel border border-hairline rounded-md p-7'>
                <div className='mb-6'>
                    <Logo size='md' />
                </div>
                <h1 className='text-xl font-semibold tracking-tight text-ink'>
                    Sign In
                </h1>
                <p className='text-xs text-muted mt-1 mb-6'>
                    Enter your details to access your workspace.
                </p>
                <form onSubmit={handleSubmit} className='space-y-4'>
                    <div>
                        <label className='block font-mono text-xs uppercase text-muted mb-1.5'>
                            Email
                        </label>
                        <input
                            type='email'
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder='name@example.com'
                            className='w-full h-10 px-3 bg-code border border-hairline rounded-md text-sm text-ink placeholder:text-muted/60 focus:outline-none focus:border-amber transition-colors'
                        />
                    </div>
                    <div>
                        <div className='flex items-center justify-between mb-1.5'>
                            <label className='block font-mono text-xs uppercase text-muted'>
                                Password
                            </label>
                            <Link href='/forgot-password' className='text-xs text-muted hover:text-amber transition-colors'>
                                Forgot password?
                            </Link>
                        </div>
                        <div className='relative'>
                            <input
                                type={showPassword ? 'text' : 'password'}
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder='••••••••••••'
                                className='w-full h-10 pl-3 pr-10 bg-code border border-hairline rounded-md text-sm text-ink placeholder:text-muted/60 focus:outline-none focus:border-amber transition-colors'
                            />
                            <button
                                type='button'
                                onClick={() => setShowPassword(!showPassword)}
                                className='absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink transition-colors cursor-pointer'
                            >
                                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                            </button>
                        </div>
                    </div>

                    {error && (
                        <div className='px-3 py-2.5 rounded-md bg-danger/10 border border-danger/30 font-mono text-xs text-danger'>
                            {error}
                        </div>
                    )}

                    <button
                        type='submit'
                        disabled={isLoading}
                        className='w-full h-10 mt-1 bg-amber hover:bg-amber-hover text-canvas rounded-md text-xs font-semibold transition-colors flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer'
                    >
                        {isLoading ? <Loader2 size={15} className='animate-spin' /> : 'Sign In'}
                    </button>
                </form>
                <div className='my-5 flex items-center gap-3'>
                    <div className='flex-1 h-px bg-hairline' />
                    <span className='font-mono text-xs uppercase text-muted'>or</span>
                    <div className='flex-1 h-px bg-hairline' />
                </div>
                <div className='grid grid-cols-2 gap-2.5'>
                    <button
                        type='button'
                        disabled={isLoading}
                        onClick={() => handleOAuth('google')}
                        className='h-9 rounded-md border border-hairline bg-code hover:bg-panel-hover text-xs font-medium text-ink transition-colors disabled:opacity-60 cursor-pointer'
                    >
                        Google
                    </button>
                    <button
                        type='button'
                        disabled={isLoading}
                        onClick={() => handleOAuth('github')}
                        className='h-9 rounded-md border border-hairline bg-code hover:bg-panel-hover text-xs font-medium text-ink transition-colors disabled:opacity-60 cursor-pointer'
                    >
                        GitHub
                    </button>
                </div>
                <p className='text-center text-xs text-muted mt-6'>
                    Don&apos;t have an account?{' '}
                    <Link href='/signup' className='font-medium text-amber hover:underline'>
                        Register
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default LoginPage;
