import { useMutation, type UseMutationResult } from '@tanstack/react-query';

import { planMigration, executeMigration, type MigrationPlanRequest, type MigrationPlanResponse, type MigrationExecuteRequest, type MigrationExecuteResponse } from '@/lib/migrations';

export const usePlanMigration = (): UseMutationResult<MigrationPlanResponse, Error, MigrationPlanRequest> => {
    return useMutation({
        mutationFn: planMigration
    });
};

export const useExecuteMigration = (): UseMutationResult<MigrationExecuteResponse, Error, MigrationExecuteRequest> => {
    return useMutation({
        mutationFn: executeMigration
    });
};
