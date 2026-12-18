import apiRequest from './api';

export interface ScanFinding {
    id: string;
    scan_id: string;
    file_path: string;
    line_number: number;
    category: string;
    algorithm: string;
    line_content: string;
    is_false_positive: boolean;
    agent_explanation: string | null;
    suggested_explanation: string | null;
}

export interface Scan {
    id: string;
    repository_id: string;
    status: string;
    created_at: string;
    completed_at: string | null;
    findings: ScanFinding[];
}

export const triggerScan = async (repositoryId: string): Promise<Scan> => {
    return apiRequest<Scan>(`/scans/repository/${repositoryId}`, { method: 'POST' });
};

export const getScan = async (scanId: string): Promise<Scan> => {
    return apiRequest<Scan>(`/scans/${scanId}`);
};

export const getScansByRepository = async (repositoryId: string): Promise<Scan[]> => {
    return apiRequest<Scan[]>(`/scans/repository/${repositoryId}`);
};
