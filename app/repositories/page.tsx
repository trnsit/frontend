'use client';

import { useRouter } from 'next/navigation';

import { GitBranch, Loader2, Lock, Plus, RefreshCw, ScanSearch, Trash2 } from 'lucide-react';

import { useRequireAuth } from '@/hooks/auth';
import { useTriggerScan } from '@/hooks/scans';
import { useGetRepositories, useGetRemoteGitHubRepositories, useCreateRepository, useDeleteRepository } from '@/hooks/repositories';

import { type RepositoryCreate } from '@/lib/repositories';

import Navbar from '@/components/NavBar';
import RepoScanHistory from '@/components/RepoScanHistory';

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

    const connectedExternalIds = new Set(repositories.map((r) => r.external_repo_id));

    const handleScan = (repositoryId: string): void => {
        triggerScanMutation.mutate(repositoryId, {
            onSuccess: (scan) => router.push(`/scans/${scan.id}`)
        });
    };

    if (!hasToken || isLoading) {
        return (
            <div className='min-h-screen bg-canvas text-ink'>
                <Navbar />
                <main className='max-w-6xl mx-auto px-4 sm:px-6 py-8 flex items-center gap-2 text-xs font-mono text-muted'>
                    <Loader2 size={14} className='animate-spin text-amber' />
                    Loading repositories...
                </main>
            </div>
        );
    }

    return (
        <div className='min-h-screen bg-canvas text-ink'>
            <Navbar />
            <main className='max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6'>
                <div className='flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-hairline'>
                    <div>
                        <p className='text-xs font-mono uppercase tracking-wider text-muted'>
                            Workspace
                        </p>
                        <h1 className='text-2xl font-semibold tracking-tight text-ink mt-1'>
                            Repositories
                        </h1>
                    </div>
                    <button
                        type='button'
                        onClick={handleGitHubCollect}
                        disabled={isFetchingRemoteGitHub}
                        className='inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-amber hover:bg-amber-hover text-canvas text-xs font-semibold transition-colors disabled:opacity-60 cursor-pointer self-start sm:self-auto'
                    >
                        <RefreshCw size={13} className={isFetchingRemoteGitHub ? 'animate-spin' : ''} />
                        {isFetchingRemoteGitHub ? 'Fetching GitHub...' : 'Sync from GitHub'}
                    </button>
                </div>

                {error && (
                    <div className='px-4 py-3 rounded-md bg-danger/10 border border-danger/30 text-xs text-danger font-mono'>
                        {error}
                    </div>
                )}

                <section className='bg-panel border border-hairline rounded-md overflow-hidden'>
                    <div className='px-4 py-2.5 bg-panel-hover/60 border-b border-hairline flex items-center justify-between'>
                        <span className='text-xs font-mono uppercase tracking-wider text-ink'>
                            Connected
                        </span>
                        <span className='text-xs font-mono tabular-nums text-muted'>
                            {repositories.length}
                        </span>
                    </div>

                    {repositories.length === 0 ? (
                        <div className='px-4 py-10 text-center space-y-1'>
                            <p className='text-sm text-ink'>No repositories connected yet.</p>
                            <p className='text-xs text-muted'>
                                Sync from GitHub above to connect a repository and run a scan.
                            </p>
                        </div>
                    ) : (
                        <div className='divide-y divide-hairline'>
                            {repositories.map((r) => {
                                const isScanning =
                                    triggerScanMutation.isPending &&
                                    triggerScanMutation.variables === r.id;
                                const isDeleting =
                                    deleteRepositoryMutation.isPending &&
                                    deleteRepositoryMutation.variables === r.id;

                                return (
                                    <div
                                        key={r.id}
                                        className='px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-panel-hover/50 transition-colors'
                                    >
                                        <div className='min-w-0 space-y-1'>
                                            <div className='flex items-center gap-2'>
                                                <span className='font-mono text-sm font-medium text-ink truncate'>
                                                    {r.full_name}
                                                </span>
                                                <span className='inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-code border border-hairline text-xs font-mono text-muted shrink-0'>
                                                    <GitBranch size={11} />
                                                    {r.default_branch}
                                                </span>

                                                {r.is_private && (
                                                    <Lock size={12} className='text-muted shrink-0' />
                                                )}
                                            </div>
                                            <p className='text-xs font-mono text-muted'>
                                                added {new Date(r.created_at).toLocaleDateString()}
                                            </p>
                                            <RepoScanHistory repositoryId={r.id} />
                                        </div>
                                        <div className='flex items-center gap-2 shrink-0'>
                                            <button
                                                type='button'
                                                onClick={() => handleScan(r.id)}
                                                disabled={isScanning}
                                                className='inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-amber hover:bg-amber-hover text-canvas text-xs font-semibold transition-colors disabled:opacity-60 cursor-pointer'
                                            >
                                                {isScanning ? (
                                                    <Loader2 size={13} className='animate-spin' />
                                                ) : (
                                                    <ScanSearch size={13} />
                                                )}

                                                {isScanning ? 'Starting...' : 'Run Scan'}
                                            </button>

                                            <button
                                                type='button'
                                                onClick={() => handleDelete(r.id)}
                                                disabled={isDeleting}
                                                className='inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-hairline text-xs font-medium text-muted hover:text-danger hover:border-danger/40 transition-colors disabled:opacity-50 cursor-pointer'
                                            >
                                                <Trash2 size={13} />
                                                Remove
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>

                {remoteGitHubRepositories.length > 0 && (
                    <section className='bg-panel border border-hairline rounded-md overflow-hidden'>
                        <div className='px-4 py-2.5 bg-panel-hover/60 border-b border-hairline flex items-center justify-between'>
                            <span className='text-xs font-mono uppercase tracking-wider text-muted'>
                                Available on GitHub
                            </span>
                            <span className='text-xs font-mono tabular-nums text-muted'>
                                {remoteGitHubRepositories.length}
                            </span>
                        </div>
                        <div className='divide-y divide-hairline'>
                            {remoteGitHubRepositories.map((r) => {
                                const isConnected = connectedExternalIds.has(r.external_repo_id);
                                const isConnecting =
                                    createRepositoryMutation.isPending &&
                                    createRepositoryMutation.variables?.external_repo_id === r.external_repo_id;

                                return (
                                    <div
                                        key={r.external_repo_id}
                                        className='px-4 py-3 flex items-center justify-between gap-3 hover:bg-panel-hover/50 transition-colors'
                                    >
                                        <div className='min-w-0 flex items-center gap-2'>
                                            <span className='font-mono text-xs font-medium text-ink truncate'>
                                                {r.full_name}
                                            </span>
                                            <span className='text-xs font-mono text-muted shrink-0'>
                                                {r.default_branch} · {r.is_private ? 'private' : 'public'}
                                            </span>
                                        </div>

                                        {isConnected ? (
                                            <span className='text-xs font-mono text-teal shrink-0'>
                                                Connected
                                            </span>
                                        ) : (
                                            <button
                                                type='button'
                                                onClick={() => handleCreateRepository(r)}
                                                disabled={isConnecting}
                                                className='inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-hairline text-xs font-medium text-ink hover:bg-panel-hover transition-colors disabled:opacity-60 cursor-pointer shrink-0'
                                            >
                                                {isConnecting ? (
                                                    <Loader2 size={12} className='animate-spin' />
                                                ) : (
                                                    <Plus size={12} />
                                                )}

                                                {isConnecting ? 'Connecting...' : 'Connect'}
                                            </button>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                )}
            </main>
        </div>
    );
};

export default Repositories;
