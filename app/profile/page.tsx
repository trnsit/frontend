'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { useQueryClient } from '@tanstack/react-query';

import { User, Mail, ShieldCheck, Fingerprint, Calendar, LogOut, Loader2 } from 'lucide-react';

import { useRequireAuth } from '@/hooks/auth';
import { useGetCurrentUser } from '@/hooks/accounts';

import { logoutSession } from '@/lib/api';

import Navbar from '@/components/NavBar';
import PasswordCard from '@/components/PasswordCard';

const Profile = (): React.ReactNode => {
    const hasToken = useRequireAuth();

    const queryClient = useQueryClient();

    const router = useRouter();

    const {
        data: user,
        isLoading,
        error
    } = useGetCurrentUser(hasToken);

    const handleSignOut = async (): Promise<void> => {
        await logoutSession();

        queryClient.clear();

        router.replace('/login');
    };

    if (!hasToken || isLoading) {
        return (
            <div className='min-h-screen bg-canvas text-ink'>
                <Navbar />
                <main className='max-w-3xl mx-auto px-4 sm:px-6 py-8 flex items-center gap-2 text-xs font-mono text-muted'>
                    <Loader2 size={14} className='animate-spin text-amber' />
                    Loading profile...
                </main>
            </div>
        );
    }

    if (error || !user) {
        return (
            <div className='min-h-screen bg-canvas text-ink'>
                <Navbar />
                <main className='max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-3'>
                    <div className='px-4 py-3 rounded-md bg-danger/10 border border-danger/30 text-xs text-danger font-mono'>
                        {error?.message || 'Failed to load profile.'}
                    </div>
                    <Link href='/login' className='inline-block text-xs font-medium text-amber hover:underline'>
                        Return to Sign In
                    </Link>
                </main>
            </div>
        );
    }

    return (
        <div className='min-h-screen bg-canvas text-ink'>
            <Navbar />
            <main className='max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6'>
                {/* Page Title */}
                <div className='pb-5 border-b border-hairline'>
                    <p className='text-xs font-mono uppercase tracking-wider text-muted'>
                        Account
                    </p>
                    <h1 className='text-2xl font-semibold tracking-tight text-ink mt-1'>
                        Profile
                    </h1>
                </div>

                {/* Profile Card */}
                <div className='bg-panel border border-hairline rounded-md overflow-hidden'>
                    {/* User Header */}
                    <div className='p-5 bg-panel-hover/60 border-b border-hairline flex items-center gap-4'>
                        <div className='w-12 h-12 rounded-md bg-code border border-hairline text-muted flex items-center justify-center'>
                            <User size={20} />
                        </div>
                        <div className='min-w-0'>
                            <h2 className='font-mono text-sm font-medium text-ink truncate'>
                                {user.email}
                            </h2>
                            <div className='flex items-center gap-2 mt-1.5'>
                                <span className={`w-1.5 h-1.5 rounded-full ${user.is_active ? 'bg-teal' : 'bg-danger'}`} />
                                <span className={`font-mono text-xs uppercase ${user.is_active ? 'text-teal' : 'text-danger'}`}>
                                    {user.is_active ? 'Active Account' : 'Inactive'}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Details List */}
                    <div className='divide-y divide-hairline text-xs'>
                        <div className='px-5 py-3.5 flex items-center justify-between gap-4'>
                            <div className='flex items-center gap-2.5 text-muted'>
                                <Mail size={14} />
                                <span>Email Address</span>
                            </div>
                            <span className='font-mono text-ink truncate'>{user.email}</span>
                        </div>
                        <div className='px-5 py-3.5 flex items-center justify-between gap-4'>
                            <div className='flex items-center gap-2.5 text-muted'>
                                <Fingerprint size={14} />
                                <span>User ID</span>
                            </div>
                            <span className='font-mono text-muted truncate'>{user.id}</span>
                        </div>
                        <div className='px-5 py-3.5 flex items-center justify-between gap-4'>
                            <div className='flex items-center gap-2.5 text-muted'>
                                <Calendar size={14} />
                                <span>Member Since</span>
                            </div>
                            <span className='font-mono text-ink tabular-nums'>
                                {new Date(user.created_at).toLocaleDateString()}
                            </span>
                        </div>
                        <div className='px-5 py-3.5 flex items-center justify-between gap-4'>
                            <div className='flex items-center gap-2.5 text-muted'>
                                <ShieldCheck size={14} />
                                <span>Security Role</span>
                            </div>
                            <span className='font-mono text-xs px-2 py-0.5 rounded bg-code border border-hairline text-ink'>
                                Workspace Administrator
                            </span>
                        </div>
                    </div>

                    {/* Sign Out Action */}
                    <div className='px-5 py-3.5 bg-panel-hover/40 border-t border-hairline flex justify-end'>
                        <button
                            type='button'
                            onClick={handleSignOut}
                            className='inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-hairline text-xs font-medium text-muted hover:text-danger hover:border-danger/40 transition-colors cursor-pointer'
                        >
                            <LogOut size={13} />
                            Sign Out
                        </button>
                    </div>
                </div>
                <PasswordCard hasPassword={user.has_password} />
            </main>
        </div>
    );
};

export default Profile;
