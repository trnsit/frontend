'use client';

import { useState, useEffect } from 'react';

import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';

import { getAccessToken } from '@/lib/api';
import { Scan, getScan, ScanFinding } from '@/lib/scans';
import { getRepository, getRepositoryFile } from '@/lib/repositories';
import { MigrationExecuteResponse, MigrationPlanResponse, planMigration, executeMigration } from '@/lib/migrations';

const Scans = (): React.ReactNode => {
    const [scan, setScan] = useState<Scan | null>(null);
    const [repoFullName, setRepoFullName] = useState<string>('');
    const [selectedFinding, setSelectedFinding] = useState<ScanFinding | null>(null);
    const [plan, setPlan] = useState<MigrationPlanResponse | null>(null);
    const [execResult, setExecResult] = useState<MigrationExecuteResponse | null>(null);
    const [isPlanning, setIsPlanning] = useState<boolean>(false);
    const [isExecuting, setIsExecuting] = useState<boolean>(false);

    const [error, setError] = useState<string>('');

    const [isLoading, setIsLoading] = useState<boolean>(true);

    const { scanId } = useParams<{ scanId: string }>();

    // Because a URL can have more than one dynamic segment (like /repositories/[repoId]/scans/[scanId]),
    // useParams() always returns an object—for example { scanId: 'abc-123' }—never a bare string.

    const router = useRouter();

    useEffect(() => {
        const token = getAccessToken();

        if (!token) {
            router.replace('/login');

            return;
        }

        const loadScan = async (): Promise<void> => {
            try {
                const data = await getScan(scanId);

                setScan(data);

                if (data.status !== 'pending' && data.status !== 'running' && intervalId) {
                    clearInterval(intervalId);
                }
            }

            catch (err) {
                setError(err instanceof Error ? err.message : 'Failed to load scan.');

                if (intervalId) {
                    clearInterval(intervalId);
                }
            }

            finally {
                setIsLoading(false);
            }
        };

        const intervalId = setInterval(loadScan, 3000);
        
        loadScan();

        return () => {
            clearInterval(intervalId);
        };
    }, [router, scanId]);

    const handlePlanMigration = async (finding: ScanFinding): Promise<void> => {
        if (!scan) return;

        setError('');
        setPlan(null);
        setExecResult(null);

        setIsPlanning(true);

        setSelectedFinding(finding);

        try {
            const repo = await getRepository(scan.repository_id);

            setRepoFullName(repo.full_name);

            const file = await getRepositoryFile(scan.repository_id, finding.file_path);
            const res = await planMigration({ file_path: finding.file_path, line_number: finding.line_number, algorithm: finding.algorithm, category: finding.category, code_content: file.content });

            setPlan(res);
        }

        catch (err) {
            setError (err instanceof Error ? err.message : 'Migration Planning not successful.');
        }
        
        finally {
            setIsPlanning(false);
        }
    };

    const handleExecuteMigration = async (): Promise<void> => {
        if (!selectedFinding || !plan || !repoFullName) return;

        setError('');
        setIsExecuting(true);

        try {
            const res = await executeMigration({ repo_full_name: repoFullName, file_rel_path: selectedFinding.file_path, migrated_file_content: plan.migrated_file_content });
            
            setExecResult(res);
        }
        
        catch (err) {
            setError (err instanceof Error ? err.message : 'Migration execution failed.');
        }

        finally {
            setIsExecuting(false);
        }
    };

    if (isLoading) {
        return (
            <div className='min-h-screen bg-white text-zinc-900 p-6'>
                <p>Loading scan...</p>
            </div>
        );
    }

    if (!scan) {
        return (
            <div className='min-h-screen bg-white text-zinc-900 p-6 space-y-4'>
                <p className='text-sm text-red-600'>{error || 'Scan not found.'}</p>
                <Link href='/repositories' className='text-sm text-zinc-950 underline'>
                    Back to Repositories
                </Link>
            </div>
        );
    }

    const isRunning = scan.status === 'pending' || scan.status === 'running';

    return (
        <div className='min-h-screen bg-white text-zinc-900 p-6 space-y-6'>
            <div className='flex items-center justify-between'>
                <h1 className='text-xl font-bold'>Scan Results</h1>
                <Link href='/repositories' className='text-sm text-zinc-600 underline'>
                    Back to Repositories
                </Link>
            </div>

            {error && (
                <p className='text-sm text-red-600'>{error}</p>
            )}

            <div className='border p-3 rounded text-sm space-y-1'>
                <p>Status: <span className='font-semibold'>{scan.status}</span></p>
                <p>Created: {new Date(scan.created_at).toLocaleString()}</p>

                {scan.completed_at && (
                    <p>Completed: {new Date(scan.completed_at).toLocaleString()}</p>
                )}
            </div>

            {isRunning ? (
                <p className='text-sm text-zinc-600'>Scanning repository and running AI audit...</p>
            ) : scan.findings.length === 0 ? (
                <p className='text-sm text-zinc-500'>No cryptographic findings detected.</p>
            ) : (
                <div className='space-y-3'>
                    <h2 className='text-sm font-semibold text-zinc-600'>
                        Findings ({scan.findings.length})
                    </h2>

                    {scan.findings.map((f) => (
                        <div key={f.id} className='border p-3 rounded space-y-1 text-sm'>
                            <p className='font-semibold'>
                                {f.algorithm} ({f.category}) — {f.is_false_positive ? 'False Positive' : 'Review Required'}
                            </p>
                            <p className='font-mono text-xs text-zinc-600'>
                                {f.file_path}:{f.line_number}
                            </p>
                            <pre className='bg-zinc-50 p-2 rounded text-xs overflow-x-auto'>{f.line_content}</pre>

                            {f.agent_explanation && (
                                <p className='text-zinc-700'>Explanation: {f.agent_explanation}</p>
                            )}

                            {f.suggested_explanation && (
                                <p className='text-zinc-700'>Suggested Fix: {f.suggested_explanation}</p>
                            )}

                            <button type='button' disabled={isPlanning} onClick={() => handlePlanMigration(f)}>Plan Migration</button>
                        </div>
                    ))}

                    {plan && (
                        <>
                            <p>{plan.complexity}</p>
                            <p>{plan.library_required}</p>
                            <p>{plan.explanation}</p>
                            <pre>{plan.migrated_file_content}</pre>
                            <button type='button' disabled={isExecuting} onClick={handleExecuteMigration}>{isExecuting ? 'Pushing...' : 'Approve & Push to GitHub'}</button>
                        </>
                    )}

                    {execResult && (
                        <>
                            <p>{execResult.message}</p>
                            <p>{execResult.branch}</p>

                            {execResult.error && <p>{execResult.error}</p>}

                            {execResult.diff && <pre>{execResult.diff}</pre>}
                        </>
                    )}
                </div>
            )}
        </div>
    );
};

export default Scans;
