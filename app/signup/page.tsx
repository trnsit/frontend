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

const SignupPage = (): React.ReactNode => {
    const [email, setEmail] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const [confirmPassword, setConfirmPassword] = useState<string>('');

    const [showPassword, setShowPassword] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(false);

    const [error, setError] = useState<string>('');

    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent): Promise<void> => {
        e.preventDefault();

        setError('');

        if (password !== confirmPassword) {
            setError('Passwords do not match.');

            return;
        }

        if (password.length < 8) {
            setError('Password must be at least 8 characters.');

            return;
        }

        setIsLoading(true);

        try {
            const response = await apiRequest<TokenResponse>('/register', {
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
            setError(err instanceof Error ? err.message : 'Registration failed. Please try again.');
        }

        finally {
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
                    Create an Account
                </h1>
                <p className='text-xs text-muted mt-1 mb-6'>
                    Enter your details to get started with Transit.
                </p>

                {error && (
                    <div className='mb-4 px-3 py-2.5 rounded-md bg-danger/10 border border-danger/30 font-mono text-xs text-danger'>
                        {error}
                    </div>
                )}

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
                        <label className='block font-mono text-xs uppercase text-muted mb-1.5'>
                            Password
                        </label>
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
                    <div>
                        <label className='block font-mono text-xs uppercase text-muted mb-1.5'>
                            Confirm Password
                        </label>
                        <input
                            type='password'
                            required
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder='••••••••••••'
                            className='w-full h-10 px-3 bg-code border border-hairline rounded-md text-sm text-ink placeholder:text-muted/60 focus:outline-none focus:border-amber transition-colors'
                        />
                    </div>
                    <button
                        type='submit'
                        disabled={isLoading}
                        className='w-full h-10 mt-1 bg-amber hover:bg-amber-hover text-canvas rounded-md text-xs font-semibold transition-colors flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer'
                    >
                        {isLoading ? <Loader2 size={15} className='animate-spin' /> : 'Create Account'}
                    </button>
                </form>
                <p className='text-center text-xs text-muted mt-6'>
                    Already have an account?{' '}
                    <Link href='/login' className='font-medium text-amber hover:underline'>
                        Log in
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default SignupPage;
