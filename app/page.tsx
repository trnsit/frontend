import Link from 'next/link';

import Logo from '@/components/Logo';

const Home = (): React.ReactNode => {
    return (
        <main className='min-h-screen bg-canvas text-ink flex flex-col items-center justify-center px-4'>
            <div className='w-full max-w-md bg-panel border border-hairline rounded-md p-8 space-y-6'>
                <Logo size='md' />
                <div className='space-y-2'>
                    <h1 className='text-xl font-semibold tracking-tight text-ink'>
                        Post-Quantum Cryptographic Migration Engine
                    </h1>
                    <p className='text-sm text-muted leading-relaxed'>
                        Scan repositories for quantum-vulnerable primitives and generate reviewable migration diffs.
                    </p>
                </div>
                <div className='flex items-center gap-3 pt-2'>
                    <Link
                        href='/login'
                        className='inline-flex items-center justify-center px-4 py-2 rounded-md bg-amber hover:bg-amber-hover text-canvas text-xs font-semibold transition-colors'
                    >
                        Sign In
                    </Link>
                    <Link
                        href='/signup'
                        className='inline-flex items-center justify-center px-4 py-2 rounded-md border border-hairline text-xs font-medium text-ink hover:bg-panel-hover transition-colors'
                    >
                        Create Account
                    </Link>
                </div>
            </div>
        </main>
    );
};

export default Home;
