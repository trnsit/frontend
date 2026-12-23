'use client';

import { useState } from 'react';

import { KeyRound, Loader2 } from 'lucide-react';

import { useSetPassword } from '@/hooks/accounts';

interface PasswordCardProps {
    hasPassword: boolean;
}

const PasswordCard = ({ hasPassword }: PasswordCardProps): React.ReactNode => {
    const [currentPassword, setCurrentPassword] = useState<string>('');
    const [newPassword, setNewPassword] = useState<string>('');
    const [confirmPassword, setConfirmPassword] = useState<string>('');

    const [validationError, setValidationError] = useState<string>('');

    const [successMessage, setSuccessMessage] = useState<string>('');

    const setPasswordMutation = useSetPassword();

    const handleSubmit = (e: React.FormEvent): void => {
        e.preventDefault();

        setValidationError('');
        setSuccessMessage('');

        if (newPassword.length < 8) {
            setValidationError('New password must be at least 8 characters.');

            return;
        }

        if (newPassword !== confirmPassword) {
            setValidationError('Passwords do not match.');

            return;
        }

        setPasswordMutation.mutate(
            hasPassword
                ? { current_password: currentPassword, new_password: newPassword }
                : { new_password: newPassword },
            {
                onSuccess: () => {
                    setCurrentPassword('');
                    setNewPassword('');
                    setConfirmPassword('');
                    setSuccessMessage(hasPassword ? 'Password updated.' : 'Password set. You can now sign in with email and password.');
                }
            }
        );
    };

    const errorMessage = validationError || setPasswordMutation.error?.message || '';

    return (
        <div className='mt-6 bg-panel border border-hairline rounded-md overflow-hidden'>
            <div className='px-5 py-3.5 bg-panel-hover/60 border-b border-hairline flex items-center gap-2.5'>
                <KeyRound size={15} className='text-muted' />
                <h2 className='text-sm font-medium text-ink'>
                    {hasPassword ? 'Update Password' : 'Set Password'}
                </h2>
            </div>
            <form onSubmit={handleSubmit} className='p-5 space-y-4'>
                <p className='text-xs text-muted'>
                    {hasPassword
                        ? 'Update the password used for email sign-in.'
                        : 'You signed in with OAuth. Set a password to also enable manual email sign-in.'}
                </p>

                {hasPassword && (
                    <div>
                        <label className='block font-mono text-xs uppercase text-muted mb-1.5'>
                            Current Password
                        </label>
                        <input
                            type='password'
                            required
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            className='w-full h-10 px-3 bg-code border border-hairline rounded-md text-sm text-ink placeholder:text-muted/60 focus:outline-none focus:border-amber transition-colors'
                        />
                    </div>
                )}

                <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                    <div>
                        <label className='block font-mono text-xs uppercase text-muted mb-1.5'>
                            New Password
                        </label>
                        <input
                            type='password'
                            required
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder='At least 8 characters'
                            className='w-full h-10 px-3 bg-code border border-hairline rounded-md text-sm text-ink placeholder:text-muted/60 focus:outline-none focus:border-amber transition-colors'
                        />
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
                            placeholder='Repeat new password'
                            className='w-full h-10 px-3 bg-code border border-hairline rounded-md text-sm text-ink placeholder:text-muted/60 focus:outline-none focus:border-amber transition-colors'
                        />
                    </div>
                </div>

                {errorMessage && (
                    <div className='px-3 py-2.5 rounded-md bg-danger/10 border border-danger/30 font-mono text-xs text-danger'>
                        {errorMessage}
                    </div>
                )}

                {successMessage && (
                    <div className='px-3 py-2.5 rounded-md bg-teal/10 border border-teal/30 font-mono text-xs text-teal'>
                        {successMessage}
                    </div>
                )}

                <div className='flex justify-end'>
                    <button
                        type='submit'
                        disabled={setPasswordMutation.isPending}
                        className='h-9 px-4 bg-amber hover:bg-amber-hover text-canvas rounded-md text-xs font-semibold transition-colors inline-flex items-center gap-2 disabled:opacity-60 cursor-pointer'
                    >
                        {setPasswordMutation.isPending && <Loader2 size={14} className='animate-spin' />}
                        {hasPassword ? 'Update Password' : 'Set Password'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default PasswordCard;
