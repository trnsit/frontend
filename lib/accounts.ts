import apiRequest from './api';

export interface UserInfo {
    id: string;
    email: string;
    is_active: boolean;
    has_password: boolean;
    created_at: string;
    updated_at: string;
}

export interface PasswordSetPayload {
    new_password: string;
    current_password?: string;
}

export interface PasswordResetPayload {
    token: string;
    new_password: string;
}

export interface MessageResponse {
    message: string;
}

export const getCurrentUser = async (): Promise<UserInfo> => {
    return apiRequest<UserInfo>('/users/me');
};

export const setPassword = async (payload: PasswordSetPayload): Promise<UserInfo> => {
    return apiRequest<UserInfo>('/users/me/password', {
        method: 'POST',
        body: JSON.stringify(payload)
    });
};

export const forgotPassword = async (email: string): Promise<MessageResponse> => {
    return apiRequest<MessageResponse>('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email })
    });
};

export const resetPassword = async (payload: PasswordResetPayload): Promise<MessageResponse> => {
    return apiRequest<MessageResponse>('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify(payload)
    });
};
