import { useQuery, useQueryClient, useMutation, type UseQueryResult, type UseMutationResult } from '@tanstack/react-query';

import { getScan, getScansByRepository, triggerScan, type Scan } from '@/lib/scans';

export const scanKeys = {
    detail: (id: string) => ['scans', id] as const,
    byRepository: (repositoryId: string) => ['scans', 'repository', repositoryId] as const
};

export const useGetScan = (scanId: string, enabled: boolean = true): UseQueryResult<Scan, Error> => {
    return useQuery({
        queryKey: scanKeys.detail(scanId),
        queryFn: () => getScan(scanId),  // Wrapping it in '() =>' prevents JS from calling it immediately on every render.
        enabled: enabled && Boolean(scanId),
        refetchInterval: (query) => {
            const status = query.state.data?.status;

            return status === 'pending' || status === 'running' ? 3000 : false;
        }

        // refetchInterval — Replaces your entire setInterval / clearInterval logic from scans/[scanId]/page.tsx.
        // As soon as status leaves 'pending' / 'running', returning false stops polling automatically (and unmounting cleans it up automatically too).
    });
};

export const useGetScansByRepository = (repositoryId: string, enabled: boolean = true): UseQueryResult<Scan[], Error> => {
    return useQuery({
        queryKey: scanKeys.byRepository(repositoryId),
        queryFn: () => getScansByRepository(repositoryId),
        enabled: enabled && Boolean(repositoryId),
        refetchInterval: (query) => {
            const hasActiveScan = query.state.data?.some(
                (scan) => scan.status === 'pending' || scan.status === 'running'
            );

            return hasActiveScan ? 3000 : false;
        }
    });
};

export const useTriggerScan = (): UseMutationResult<Scan, Error, string> => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: triggerScan,
        onSuccess: (scan) => {
            queryClient.setQueryData(scanKeys.detail(scan.id), scan);
            queryClient.invalidateQueries({ queryKey: scanKeys.byRepository(scan.repository_id) });
        }
    });
};
