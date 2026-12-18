import apiRequest from './api';

export interface MigrationPlanRequest {
    file_path: string;
    line_number: number;
    algorithm: string;
    category: string;
    code_content: string;
    target_standard?: string | null;
}

export interface MigrationPlanResponse {
    migrated_file_content: string;
    explanation: string;
    library_required: string;
    complexity: string;
}

export interface MigrationExecuteRequest {
    repo_full_name: string;
    file_rel_path: string;
    migrated_file_content: string;
    branch_name?: string | null;
}

export interface MigrationExecuteResponse {
    success: boolean;
    branch: string | null;
    repo: string | null;
    diff: string | null;
    error: string | null;
    message: string;
}

export const planMigration = async (data: MigrationPlanRequest): Promise<MigrationPlanResponse> => {
    return apiRequest<MigrationPlanResponse>('/intelligence/migration/plan', { method: 'POST', body: JSON.stringify(data) });
};

export const executeMigration = async (data: MigrationExecuteRequest): Promise<MigrationExecuteResponse> => {
    return apiRequest<MigrationExecuteResponse>('/intelligence/migration/execute', { method: 'POST', body: JSON.stringify(data) });
};
