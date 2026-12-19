'use client';

import { useRouter } from 'next/navigation';

import { useRequireAuth } from '@/hooks/auth';
import { useTriggerScan } from '@/hooks/scans';
import { useGetRepositories, useGetRemoteGitHubRepositories, useCreateRepository, useDeleteRepository } from '@/hooks/repositories';

import { type RepositoryCreate } from '@/lib/repositories';

const Repositories = (): React.ReactNode => {
    const hasToken = useRequireAuth();

    const router = useRouter();

    // queryClient stores the cached data and metadata, and useGetRepositories() (via useQuery) returns a status wrapper object around that cache entry, containing fields like:
    //     {
    //     data,  -> Repository[] | undefined (the actual API response)
    //     error,  -> Error | null
    //     isLoading,  -> boolean (true on first fetch with no cached data)
    //     isFetching,  -> boolean (true whenever a request is in flight)
    //     isError,  -> boolean
    //     isSuccess,  -> boolean
    //     refetch,  -> () => function to manually re-run getRepositories
    //     ...a few more helpers
    //     }

    const {
        data: repositories = [],  // Renames data to repositories and defaults it to [] while loading (since data starts as undefined).
        isLoading,
        error: repositoriesError  // Renamed so it won't collide with errors from the other hooks we add next.
    } = useGetRepositories(hasToken);

    const {
        data: remoteGitHubRepositories = [],
        isFetching: isFetchingRemoteGitHub,
        error: remoteGitHubError,
        refetch: fetchRemoteGitHubRepositories
    } = useGetRemoteGitHubRepositories();

    const handleGitHubCollect = (): void => {
        fetchRemoteGitHubRepositories();
    };

    const createRepositoryMutation = useCreateRepository();

    const handleCreateRepository = (data: RepositoryCreate): void => {
        createRepositoryMutation.mutate(data);
    };

    const deleteRepositoryMutation = useDeleteRepository();

    const handleDelete = (id: string): void => {
        deleteRepositoryMutation.mutate(id);
    };

    const triggerScanMutation = useTriggerScan();

    const error =
        triggerScanMutation.error?.message ||
        repositoriesError?.message ||
        remoteGitHubError?.message ||
        createRepositoryMutation.error?.message ||
        deleteRepositoryMutation.error?.message ||
        '';

    const handleScan = (repositoryId: string): void => {
        triggerScanMutation.mutate(repositoryId, {
            onSuccess: (scan) => router.push(`/scans/${scan.id}`)
        });
    };

    if (!hasToken || isLoading) {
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
                                disabled={deleteRepositoryMutation.isPending}
                            >
                                Delete
                            </button>
                            <button
                                type='button'
                                onClick={() => handleScan(r.id)}
                                className='text-sm text-zinc-900 cursor-pointer'
                                disabled={triggerScanMutation.isPending && triggerScanMutation.variables === r.id}
                            >
                                {triggerScanMutation.isPending && triggerScanMutation.variables === r.id ? 'Starting...' : 'Scan'}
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
                    disabled={isFetchingRemoteGitHub}
                >
                    {isFetchingRemoteGitHub ? 'Fetching...' : 'Import From GitHub'}
                </button>

                {remoteGitHubRepositories.map((r) => (
                    <div key={r.external_repo_id} className='flex items-center gap-4 border p-2 rounded'>
                        <span>{r.full_name} ({r.default_branch})</span>
                        <button
                            type='button'
                            onClick={() => handleCreateRepository(r)}
                            className='text-sm text-blue-600 cursor-pointer'
                            disabled={createRepositoryMutation.isPending}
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
