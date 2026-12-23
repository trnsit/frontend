'use client';

import { useState } from 'react';

import Link from 'next/link';

import { Loader2 } from 'lucide-react';

import { useForgotPassword } from '@/hooks/accounts';

import Logo from '@/components/Logo';

const ForgotPasswordPage = (): React.ReactNode => {
    const [email, setEmail] = useState<string>('');

    const forgotPasswordMutation = useForgotPassword();

    const handleSubmit = (e: React.FormEvent): void => {
        e.preventDefault();

        forgotPasswordMutation.mutate(email.trim());
    }

    return (
        <div className='min-h-screen bg-canvas text-ink flex flex-col items-center justify-center px-4 py-12'>
            <div className='w-full max-w-sm bg-panel border border-hairline rounded-md p-7'>
                <div className='mb-6'>
                    <Logo size='md' />
                </div>
                <h1 className='text-xl font-semibold tracking-tight text-ink'>
                    Reset Password
                </h1>
                <p className='text-xs text-muted mt-1 mb-6'>
                    Enter your account email and we&apos;ll send a reset link.
                </p>

                {forgotPasswordMutation.isSuccess ? (
                    <div className='space-y-4'>
                        <div className='px-3 py-2.5 rounded-md bg-teal/10 border border-teal/30 font-mono text-xs text-teal'>
                            {forgotPasswordMutation.data.message}
                        </div>
                        <p className='text-xs text-muted'>
                            In local dev without SMTP configured, check <span className='font-mono text-ink'>docker logs transit-accounts</span> for the reset link.
                        </p>
                    </div>
                ) : (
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

                        {forgotPasswordMutation.error && (
                            <div className='px-3 py-2.5 rounded-md bg-danger/10 border border-danger/30 font-mono text-xs text-danger'>
                                {forgotPasswordMutation.error.message}
                            </div>
                        )}

                        <button
                            type='submit'
                            disabled={forgotPasswordMutation.isPending}
                            className='w-full h-10 mt-1 bg-amber hover:bg-amber-hover text-canvas rounded-md text-xs font-semibold transition-colors flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer'
                        >
                            {forgotPasswordMutation.isPending ? <Loader2 size={15} className='animate-spin' /> : 'Send Reset Link'}
                        </button>
                    </form>
                )}

                <p className='text-center text-xs text-muted mt-6'>
                    Remembered your password?{' '}
                    <Link href='/login' className='font-medium text-amber hover:underline'>
                        Sign In
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default ForgotPasswordPage;
