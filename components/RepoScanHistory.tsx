'use client';

import Link from 'next/link';

import { ArrowUpRight } from 'lucide-react';

import { useGetScansByRepository } from '@/hooks/scans';

interface RepoScanHistoryProps {
    repositoryId: string;
}

const RepoScanHistory = ({ repositoryId }: RepoScanHistoryProps): React.ReactNode => {
    const { data: scans = [], isLoading } = useGetScansByRepository(repositoryId);

    if (isLoading) {
        return <p className='font-mono text-xs text-muted mt-2'>loading scans...</p>;
    }

    if (scans.length === 0) {
        return <p className='font-mono text-xs text-muted mt-2'>no scans yet</p>;
    }

    const sorted = [...scans].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

    return (
        <div className='flex flex-wrap items-center gap-1.5 mt-2'>
            {sorted.slice(0, 5).map((scan) => {
                const isRunning = scan.status === 'pending' || scan.status === 'running';
                const isFailed = scan.status === 'failed';
                const dotClass = isRunning
                    ? 'bg-amber animate-pulse'
                    : isFailed
                        ? 'bg-danger'
                        : 'bg-teal';

                return (
                    <Link
                        key={scan.id}
                        href={`/scans/${scan.id}`}
                        className='inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-code border border-hairline hover:border-amber/60 font-mono text-xs text-ink transition-colors'
                    >
                        <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`} />
                        <span>{scan.id.slice(0, 8)}</span>
                        <span className='text-muted'>· {scan.findings.length} findings</span>
                        <ArrowUpRight size={11} className='text-muted' />
                    </Link>
                );
            })}
        </div>
    );
};

export default RepoScanHistory;
