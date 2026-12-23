'use client';

import { Suspense, useState } from 'react';

// <Suspense> is React's built-in wrapper
// that shows a temporary fallback (like our spinner) while a child component isn't ready to render yet.

// In Next.js, calling useSearchParams() inside a page breaks npm run build
// unless it's wrapped in <Suspense>—because during static pre-rendering,
// the URL query string (?token=...) doesn't exist yet on the server.
// Wrapping <ResetPasswordForm /> inside <Suspense> keeps production builds green!

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

import { Eye, EyeOff, Loader2 } from 'lucide-react';

import { useResetPassword } from '@/hooks/accounts';

import Logo from '@/components/Logo';

const ResetPasswordForm = (): React.ReactNode => {
    const searchParams = useSearchParams();
    const token = searchParams.get('token') ?? '';

    const [newPassword, setNewPassword] = useState<string>('');
    const [confirmPassword, setConfirmPassword] = useState<string>('');

    const [showPassword, setShowPassword] = useState<boolean>(false);

    const [validationError, setValidationError] = useState<string>('');

    const resetPasswordMutation = useResetPassword();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        setValidationError('');

        if (!token) {
            setValidationError('Reset token is missing from the link.');

            return;
        }

        if (newPassword.length < 8) {
            setValidationError('Password must be at least 8 characters.');
        }

        if (newPassword !== confirmPassword) {
            setValidationError('Passwords do not match.');

            return;
        }

        resetPasswordMutation.mutate({
            token,
            new_password: newPassword
        });
    };

    const errorMessage = validationError || resetPasswordMutation.error?.message || '';

    return (
        <div className='w-full max-w-sm bg-panel border border-hairline rounded-md p-7'>
            <div className='mb-6'>
                <Logo size='md' />
            </div>
            <h1 className='text-xl font-semibold tracking-tight text-ink'>
                Choose New Password
            </h1>
            <p className='text-xs text-muted mt-1 mb-6'>
                Enter a new password for your Transit account.
            </p>

            {resetPasswordMutation.isSuccess ? (
                <div className='space-y-4'>
                    <div className='px-3 py-2.5 rounded-md bg-teal/10 border border-teal/30 font-mono text-xs text-teal'>
                        {resetPasswordMutation.data.message}
                    </div>
                    <Link
                        href='/login'
                        className='w-full h-10 bg-amber hover:bg-amber-hover text-canvas rounded-md text-xs font-semibold transition-colors flex items-center justify-center'
                    >
                        Go to Sign In
                    </Link>
                </div>
            ) : (
                <form onSubmit={handleSubmit} className='space-y-4'>
                    <div>
                        <label className='block font-mono text-xs uppercase text-muted mb-1.5'>
                            New Password
                        </label>
                        <div className='relative'>
                            <input
                                type={showPassword ? 'text' : 'password'}
                                required
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                placeholder='At least 8 characters'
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
                            type={showPassword ? 'text' : 'password'}
                            required
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder='Repeat new password'
                            className='w-full h-10 px-3 bg-code border border-hairline rounded-md text-sm text-ink placeholder:text-muted/60 focus:outline-none focus:border-amber transition-colors'
                        />
                    </div>

                    {errorMessage && (
                        <div className='px-3 py-2.5 rounded-md bg-danger/10 border border-danger/30 font-mono text-xs text-danger'>
                            {errorMessage}
                        </div>
                    )}

                    <button
                        type='submit'
                        disabled={resetPasswordMutation.isPending}
                        className='w-full h-10 mt-1 bg-amber hover:bg-amber-hover text-canvas rounded-md text-xs font-semibold transition-colors flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer'
                    >
                        {resetPasswordMutation.isPending ? <Loader2 size={15} className='animate-spin' /> : 'Reset Password'}
                    </button>
                </form>
            )}
        </div>
    );
};

const ResetPasswordPage = (): React.ReactNode => {
    return (
        <div className='min-h-screen bg-canvas text-ink flex flex-col items-center justify-center px-4 py-12'>
            <Suspense fallback={<Loader2 size={18} className='animate-spin text-muted' />}>
                <ResetPasswordForm />
            </Suspense>
        </div>
    );
};

export default ResetPasswordPage;
