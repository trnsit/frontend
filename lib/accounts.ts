import apiRequest from './api';

export interface UserInfo {
    id: string;
    email: string;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

export const getCurrentUser = async (): Promise<UserInfo> => {
    return apiRequest<UserInfo>('/users/me');
};
