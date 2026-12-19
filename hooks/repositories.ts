import { useQuery, useMutation, useQueryClient, type UseQueryResult, type UseMutationResult } from '@tanstack/react-query';

import { getRepositories, getRemoteGitHubRepositories, createRepository, deleteRepository, type Repository, type RepositoryCreate } from '@/lib/repositories';

export const repositoryKeys = {
    all: ['repositories'] as const,  // 'as const' to make the value static so no accidental pushes occur.
    remote: ['repositories', 'remote'] as const,
    detail: (id: string) => ['repositories', id] as const
};

export const useGetRepositories = (enabled: boolean = true): UseQueryResult<Repository[], Error> => {  // UseQueryResult<TData, TError> has two generic slots — one for success, one for failure.
    return useQuery({
        queryKey: repositoryKeys.all,
        queryFn: getRepositories,
        enabled
    });
};

export const useGetRemoteGitHubRepositories = (): UseQueryResult<RepositoryCreate[], Error> => {
    return useQuery({
        queryKey: repositoryKeys.remote,
        queryFn: getRemoteGitHubRepositories,
        enabled: false  // Only fetch when the user explicitly clicks "Import From GitHub"
    });
};

export const useCreateRepository = (): UseMutationResult<Repository, Error, RepositoryCreate> => {  // 3 generic slots: <TData, TError, TVariables> → returns Repository, throws Error, takes RepositoryCreate.
    const queryClient = useQueryClient();

    // useQueryClient() — Grabs the shared queryClient broadcasted by QueryProvider (no prop drilling!).

    return useMutation({
        mutationFn: createRepository,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: repositoryKeys.all, exact: true });
        }
    });
};

// useMutation — Used for writes (POST, PUT, DELETE) instead of useQuery (which is for reads/GET).
// invalidateQueries({ ..., exact: true }) — Marks only ['repositories'] as stale so the connected list refetches automatically without touching ['repositories', 'remote'].

export const useDeleteRepository = (): UseMutationResult<void, Error, string> => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: deleteRepository,
        onSuccess: (_, id) => {
            queryClient.invalidateQueries({ queryKey: repositoryKeys.all, exact: true });
            queryClient.removeQueries({ queryKey: repositoryKeys.detail(id) });
        }
    });
};
