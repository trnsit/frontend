'use client';

import { useState, useEffect } from 'react';

import { getAccessToken } from '@/lib/api';
import { triggerScan } from '@/lib/scans';
import { Repository, RepositoryCreate, getRepositories, getRemoteGitHubRepositories, createRepository, deleteRepository } from '@/lib/repositories';

import { useRouter } from 'next/navigation';

const Repositories = (): React.ReactNode => {
    const [repositories, setRepositories] = useState<Repository[]>([]);
    const [remoteRepositories, setRemoteRepositories] = useState<RepositoryCreate[]>([]);

    const [scanningId, setScanningId] = useState<string>('');

    const [error, setError] = useState<string>('');

    const [isLoading, setIsLoading] = useState<boolean>(true);

    const router = useRouter();

    useEffect(() => {
        const loadRepositories = async (): Promise<void> => {
            const token = getAccessToken();

            if (!token) {
                router.replace('/login');

                return;
            }

            try {
                const data = await getRepositories();

                setRepositories(data);
            }

            catch (err) {
                setError(err instanceof Error ? err.message : 'Failed to load repositories.');
            }

            finally {
                setIsLoading(false);
            }
        };

        loadRepositories();
    }, [router]);

    const handleDelete = async (id: string): Promise<void> => {
        setError('');

        try {
            await deleteRepository(id);

            setRepositories((prev) => prev.filter((r) => r.id !== id));
        }

        catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to delete repository.');
        }
    };

    const handleGitHubCollect = async (): Promise<void> => {
        setError('');

        try {
            const data = await getRemoteGitHubRepositories();

            setRemoteRepositories(data);
        }

        catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to fetch GitHub repositories.');
        }
    };

    const handleCreateRepository = async (data: RepositoryCreate): Promise<void> => {
        setError('');

        try {
            const repository = await createRepository(data);

            setRepositories((prev) => [...prev, repository]);
        }

        catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to connect repository.');
        }
    };

    const handleScan = async (repositoryId: string): Promise<void> => {
        setError('');
        setScanningId(repositoryId);

        try {
            const scan = await triggerScan(repositoryId);

            router.push(`/scans/${scan.id}`);
        }

        catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to start scan.');

            setScanningId('');
        }
    };

    if (isLoading) {
        return (
            <div className='min-h-screen bg-white text-zinc-900 p-6'>
                <h1>Loading...</h1>
            </div>
        );
    }

    return (
        <div className='min-h-screen bg-white text-zinc-900 p-6 space-y-6'>
            <h1 className='text-xl font-bold'>Repositories</h1>

            {error && (
                <p className='text-sm text-red-600'>{error}</p>
            )}

            <div className='space-y-2'>
                <h2 className='text-sm font-semibold text-zinc-600'>Connected Repositories</h2>

                {repositories.length === 0 ? (
                    <p className='text-sm text-zinc-500'>No repositories connected yet.</p>
                ) : (
                    repositories.map((r) => (
                        <div key={r.id} className='flex items-center gap-4 border p-2 rounded'>
                            <span>{r.full_name} ({r.default_branch})</span>
                            <button
                                type='button'
                                onClick={() => handleDelete(r.id)}
                                className='text-sm text-red-600 cursor-pointer'
                            >
                                Delete
                            </button>
                            <button
                                type='button'
                                onClick={() => handleScan(r.id)}
                                className='text-sm text-zinc-900 cursor-pointer'
                                disabled={scanningId===r.id}
                            >
                                {scanningId === r.id ? 'Starting...' : 'Scan'}
                            </button>
                        </div>
                    ))
                )}
            </div>
            <div className='space-y-2'>
                <button
                    type='button'
                    onClick={handleGitHubCollect}
                    className='px-3 py-1.5 bg-zinc-950 text-white text-sm rounded cursor-pointer'
                >
                    Import From GitHub
                </button>

                {remoteRepositories.map((r) => (
                    <div key={r.external_repo_id} className='flex items-center gap-4 border p-2 rounded'>
                        <span>{r.full_name} ({r.default_branch})</span>
                        <button
                            type='button'
                            onClick={() => handleCreateRepository(r)}
                            className='text-sm text-blue-600 cursor-pointer'
                        >
                            Connect
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Repositories;
