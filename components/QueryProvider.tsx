'use client';

import { useState } from 'react';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

// You can't write ({ children }: React.ReactNode), because React always passes one props object ({ children: ... }),
// so children is a key inside that object, not the whole parameter.

const QueryProvider = ({ children }: { children: React.ReactNode }): React.ReactNode => {
    const [queryClient] = useState(() => (
        new QueryClient({
            defaultOptions: {
                queries: {
                    staleTime: 30 * 1000,  // Treat data as fresh for 30s to avoid redundant refetches
                    retry: 1,  // Retry once on transient network errors
                    refetchOnWindowFocus: false
                }
            }
        })
    ));

    // Created QueryClient inside useState so each client session keeps one stable cache
    // and Next.js never shares cache state between server requests.

    return (
        <QueryClientProvider client={queryClient}>
            {children}
            <ReactQueryDevtools initialIsOpen={false} />
        </QueryClientProvider>
    );
};

export default QueryProvider;
