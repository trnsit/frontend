import { useQuery, useMutation, useQueryClient, type UseQueryResult, type UseMutationResult } from '@tanstack/react-query';

import { getCurrentUser, setPassword, forgotPassword, resetPassword, type UserInfo, type PasswordSetPayload, type PasswordResetPayload, type MessageResponse } from '@/lib/accounts';

export const accountKeys = {
    me: ['accounts', 'me'] as const
};

export const useGetCurrentUser = (enabled: boolean = true): UseQueryResult<UserInfo, Error> => {
    return useQuery({
        queryKey: accountKeys.me,
        queryFn: getCurrentUser,
        enabled
    });
};

export const useSetPassword = (): UseMutationResult<UserInfo, Error, PasswordSetPayload> => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: setPassword,
        onSuccess: (updatedUser) => {
            queryClient.setQueryData(accountKeys.me, updatedUser);
        }
    });
};

export const useForgotPassword = (): UseMutationResult<MessageResponse, Error, string> => {
    return useMutation({
        mutationFn: forgotPassword
    });
};

export const useResetPassword = (): UseMutationResult<MessageResponse, Error, PasswordResetPayload> => {
    return useMutation({
        mutationFn: resetPassword
    });
};
