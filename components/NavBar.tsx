'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

import { useQueryClient } from '@tanstack/react-query';

import { LogOut } from 'lucide-react';

import { logoutSession } from '@/lib/api';

import Logo from '@/components/Logo';

const navItems = [
    { label: 'Repositories', href: '/repositories', match: ['/repositories', '/scans'] },
    { label: 'Profile', href: '/profile', match: ['/profile'] }
];

const Navbar = (): React.ReactNode => {
    const pathname = usePathname();
    const router = useRouter();
    const queryClient = useQueryClient();

    const handleSignOut = async (): Promise<void> => {
        await logoutSession();

        queryClient.clear();

        router.replace('/login');
    };

    return (
        <header className='sticky top-0 z-10 h-14 bg-panel border-b border-hairline'>
            <div className='max-w-6xl h-full mx-auto px-4 sm:px-6 flex items-center justify-between gap-6'>
                <div className='flex items-center gap-6'>
                    <Link href='/repositories' className='flex items-center'>
                        <Logo size='sm' />
                    </Link>
                    <nav className='flex items-center gap-1'>
                        {navItems.map((item) => {
                            const isActive = item.match.some((prefix) => pathname.startsWith(prefix));

                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${isActive
                                            ? 'bg-panel-hover text-ink'
                                            : 'text-muted hover:text-ink'
                                        }`}
                                >
                                    {item.label}
                                </Link>
                            );
                        })}
                    </nav>
                </div>
                <button
                    type='button'
                    onClick={handleSignOut}
                    className='inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-hairline text-xs font-medium text-muted hover:text-ink hover:bg-panel-hover transition-colors cursor-pointer'
                >
                    <LogOut size={13} />
                    Sign out
                </button>
            </div>
        </header>
    );
};

export default Navbar;
