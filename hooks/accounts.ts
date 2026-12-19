import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import { getCurrentUser, type UserInfo } from '@/lib/accounts';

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
