import apiRequest from './api';

export interface RepositoryCreate {
    provider: string;
    external_repo_id: string;
    name: string;
    full_name: string;
    url: string;
    default_branch: string;
    is_private: boolean;
}

export interface Repository {
    id: string;
    user_id: string;

    provider: string;
    external_repo_id: string;
    name: string;
    full_name: string;
    url: string;
    default_branch: string;
    is_private: boolean;

    created_at: string;
    updated_at: string;
}

export const getRepositories = async (): Promise<Repository[]> => {
    return apiRequest<Repository[]>('/repositories');
};

export const getRemoteGitHubRepositories = async (): Promise<RepositoryCreate[]> => {
    return apiRequest<RepositoryCreate[]>('/repositories/github/remote');
};

export const createRepository = async (data: RepositoryCreate): Promise<Repository> => {
    return apiRequest<Repository>('/repositories', {
        method: 'POST',
        body: JSON.stringify(data)
    });
};

export const deleteRepository = async (id: string): Promise<void> => {
    return apiRequest<void>(`/repositories/${id}`, {
        method: 'DELETE'
    });
};

export const getRepository = async (id: string): Promise<Repository> => {
    return apiRequest<Repository>(`/repositories/${id}`);
};

export const getRepositoryFile = async (id: string, path: string): Promise<{ file_path: string; content: string }> => {
    return apiRequest<{ file_path: string; content: string }>(`/repositories/${id}/file?path=${encodeURIComponent(path)}`);
};

// Notice no 'await' in the return statements, even when the 'apiRequest' function returns a Promise?
// That's because JavaScript wraps every function with the 'async' keyword with a Promise body (Outer)
// anyway, under the hood, if the result is a "regular" value; if the value is a Promise itself, no need of (nested) wrapping.
