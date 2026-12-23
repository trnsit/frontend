'use client';

import { useState } from 'react';

import Link from 'next/link';
import { useParams } from 'next/navigation';

import { ArrowLeft, Check, CheckCircle2, Copy, ExternalLink, GitBranch, Loader2, ShieldAlert, Wrench } from 'lucide-react';

import { useGetScan } from '@/hooks/scans';
import { useRequireAuth } from '@/hooks/auth';
import { usePlanMigration, useExecuteMigration } from '@/hooks/migrations';

import { type ScanFinding } from '@/lib/scans';
import { getRepository, getRepositoryFile } from '@/lib/repositories';

import Navbar from '@/components/NavBar';

const Scans = (): React.ReactNode => {
    const hasToken = useRequireAuth();

    const [repoFullName, setRepoFullName] = useState<string>('');
    const [selectedFinding, setSelectedFinding] = useState<ScanFinding | null>(null);

    const [filter, setFilter] = useState<'all' | 'active' | 'fp'>('all');
    
    const [prepError, setPrepError] = useState<string>('');
    
    const [isPreparing, setIsPreparing] = useState<boolean>(false);
    
    const [copiedDiff, setCopiedDiff] = useState<boolean>(false);

    const { scanId } = useParams<{ scanId: string }>();

    // Because a URL can have more than one dynamic segment (like /repositories/[repoId]/scans/[scanId]),
    // useParams() always returns an object—for example { scanId: 'abc-123' }—never a bare string.

    const {
        data: scan,
        isLoading,
        error: scanError
    } = useGetScan(scanId, hasToken);

    const planMigrationMutation = usePlanMigration();

    const handleSelectFinding = (finding: ScanFinding): void => {
        if (selectedFinding?.id === finding.id) return;

        setSelectedFinding(finding);
        setPrepError('');

        planMigrationMutation.reset();
        executeMigrationMutation.reset();
    };

    const handlePlanMigration = async (finding: ScanFinding): Promise<void> => {
        if (!scan) return;

        setPrepError('');

        planMigrationMutation.reset();  // Clears the previous plan and error whenever you switch to a different finding — replacing setPlan(null) and setError('').
        executeMigrationMutation.reset();

        setSelectedFinding(finding);

        try {
            const repo = await getRepository(scan.repository_id);

            setRepoFullName(repo.full_name);

            const file = await getRepositoryFile(scan.repository_id, finding.file_path);

            planMigrationMutation.mutate({
                file_path: finding.file_path,
                line_number: finding.line_number,
                algorithm: finding.algorithm,
                category: finding.category,
                code_content: file.content
            });
        }

        catch (err) {
            setPrepError(err instanceof Error ? err.message : 'Migration planning preparation failed.');
        }

        finally {
            setIsPreparing(false);
        }
    };

    const executeMigrationMutation = useExecuteMigration();

    const plan = planMigrationMutation.data;
    const execResult = executeMigrationMutation.data;
    const isPlanning = isPreparing || planMigrationMutation.isPending;
    const isExecuting = executeMigrationMutation.isPending;

    const error =
        prepError ||
        scanError?.message ||
        planMigrationMutation.error?.message ||
        executeMigrationMutation.error?.message ||
        '';

    const handleExecuteMigration = (): void => {
        if (!selectedFinding || !plan || !repoFullName) return;

        setPrepError('');

        executeMigrationMutation.mutate({
            repo_full_name: repoFullName,
            file_rel_path: selectedFinding.file_path,
            migrated_file_content: plan.migrated_file_content
        });
    };

    if (!hasToken || isLoading) {
        return (
            <div className='min-h-screen bg-canvas text-ink'>
                <Navbar />
                <main className='max-w-6xl mx-auto px-4 sm:px-6 py-8 flex items-center gap-2 text-xs font-mono text-muted'>
                    <Loader2 size={14} className='animate-spin text-amber' />
                    Loading scan...
                </main>
            </div>
        );
    }

    if (!scan) {
        return (
            <div className='min-h-screen bg-canvas text-ink'>
                <Navbar />
                <main className='max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-4'>
                    <div className='px-4 py-3 rounded-md bg-danger/10 border border-danger/30 text-xs text-danger font-mono'>
                        {error || 'Scan not found.'}
                    </div>
                    <Link
                        href='/repositories'
                        className='inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-ink transition-colors'
                    >
                        <ArrowLeft size={13} />
                        Back to Repositories
                    </Link>
                </main>
            </div>
        );
    }

    const isRunning = scan.status === 'pending' || scan.status === 'running';
    const isFailed = scan.status === 'failed';

    const falsePositiveCount = scan.findings.filter((f) => f.is_false_positive).length;
    const activeCount = scan.findings.length - falsePositiveCount;

    const visibleFindings = scan.findings.filter((f) => {
        if (filter === 'active') return !f.is_false_positive;
        if (filter === 'fp') return f.is_false_positive;

        return true;
    });

    const activeFinding = selectedFinding ?? visibleFindings[0] ?? null;
    const isActiveFindingPlanned = activeFinding !== null && selectedFinding?.id === activeFinding.id;

    const statusStyles = isRunning
        ? 'bg-amber/10 text-amber border-amber/30'
        : isFailed
            ? 'bg-danger/10 text-danger border-danger/30'
            : 'bg-teal/10 text-teal border-teal/30';

    const statusDot = isRunning
        ? 'bg-amber animate-pulse'
        : isFailed
            ? 'bg-danger'
            : 'bg-teal';

    const getBadgeMeta = (category: string, isFalsePositive: boolean): { badgeClass: string; label: string } => {
        if (isFalsePositive) {
            return { badgeClass: 'bg-code border border-hairline text-muted', label: 'FALSE POSITIVE' };
        }

        if (category === 'POST_QUANTUM') {
            return { badgeClass: 'bg-teal/15 text-teal', label: 'SAFE' };
        }

        if (category === 'QUANTUM_SAFE_CLASSICAL' || category === 'Library Import') {
            return { badgeClass: 'bg-code border border-hairline text-muted', label: 'INFO' };
        }

        return { badgeClass: 'bg-amber/15 text-amber', label: 'REVIEW' };
    };

    return (
        <div className='min-h-screen bg-canvas text-ink'>
            <Navbar />
            <main className='max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6'>
                {/* Header */}
                <div className='flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-hairline'>
                    <div className='space-y-2'>
                        <Link
                            href='/repositories'
                            className='inline-flex items-center gap-1.5 text-xs font-mono text-muted hover:text-ink transition-colors'
                        >
                            <ArrowLeft size={12} />
                            Repositories
                        </Link>
                        <div className='flex flex-wrap items-center gap-3'>
                            <h1 className='text-2xl font-semibold tracking-tight text-ink'>
                                Scan Results
                            </h1>
                            <span className='px-2 py-0.5 rounded bg-panel border border-hairline font-mono text-xs text-muted'>
                                {scan.id.slice(0, 8)}
                            </span>
                            <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded border font-mono text-xs uppercase ${statusStyles}`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${statusDot}`} />
                                {scan.status}
                            </span>
                        </div>
                        <p className='text-xs font-mono text-muted'>
                            started {new Date(scan.created_at).toLocaleString()}
                            {scan.completed_at && ` · completed ${new Date(scan.completed_at).toLocaleString()}`}
                        </p>
                    </div>
                    <div className='flex items-center gap-5 font-mono text-xs'>
                        <div>
                            <div className='text-muted uppercase'>Findings</div>
                            <div className='text-base font-semibold tabular-nums text-ink mt-0.5'>
                                {scan.findings.length}
                            </div>
                        </div>
                        <div className='h-8 w-px bg-hairline' />
                        <div>
                            <div className='text-muted uppercase'>Active</div>
                            <div className='text-base font-semibold tabular-nums text-amber mt-0.5'>
                                {activeCount}
                            </div>
                        </div>
                        <div className='h-8 w-px bg-hairline' />
                        <div>
                            <div className='text-muted uppercase'>False Pos.</div>
                            <div className='text-base font-semibold tabular-nums text-muted mt-0.5'>
                                {falsePositiveCount}
                            </div>
                        </div>
                    </div>
                </div>

                {error && (
                    <div className='px-4 py-3 rounded-md bg-danger/10 border border-danger/30 text-xs text-danger font-mono'>
                        {error}
                    </div>
                )}

                {isRunning ? (
                    <div className='bg-panel border border-hairline rounded-md px-5 py-12 flex flex-col items-center justify-center gap-3 text-center'>
                        <Loader2 size={20} className='animate-spin text-amber' />
                        <p className='text-sm text-ink'>Scanning repository and running audit...</p>
                        <p className='text-xs font-mono text-muted'>This view refreshes automatically.</p>
                    </div>
                ) : scan.findings.length === 0 ? (
                    <div className='bg-panel border border-hairline rounded-md px-5 py-12 flex flex-col items-center justify-center gap-2 text-center'>
                        <CheckCircle2 size={20} className='text-teal' />
                        <p className='text-sm text-ink'>No cryptographic findings detected.</p>
                        <p className='text-xs text-muted'>No vulnerable primitives were flagged in this scan.</p>
                    </div>
                ) : (
                    <div className='grid grid-cols-1 lg:grid-cols-12 gap-5 items-start'>
                        {/* Left: Findings List */}
                        <section className='lg:col-span-5 bg-panel border border-hairline rounded-md overflow-hidden'>
                            <div className='px-4 py-2.5 bg-panel-hover/60 border-b border-hairline flex items-center justify-between gap-2'>
                                <span className='text-xs font-mono uppercase tracking-wider text-ink'>
                                    Findings ({visibleFindings.length})
                                </span>
                                <div className='flex items-center gap-1'>
                                    {(['all', 'active', 'fp'] as const).map((tab) => (
                                        <button
                                            key={tab}
                                            type='button'
                                            onClick={() => {
                                                setFilter(tab);
                                                setSelectedFinding(null);
                                            }}
                                            className={`px-2 py-0.5 rounded font-mono text-xs uppercase transition-colors cursor-pointer ${filter === tab
                                                    ? 'bg-panel text-ink border border-hairline'
                                                    : 'text-muted hover:text-ink border border-transparent'
                                                }`}
                                        >
                                            {tab === 'fp' ? 'FP' : tab}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {visibleFindings.length === 0 ? (
                                <p className='px-4 py-8 text-center text-xs text-muted'>
                                    No findings match this filter.
                                </p>
                            ) : (
                                <div className='divide-y divide-hairline'>
                                    {visibleFindings.map((f) => {
                                        const isSelected = activeFinding?.id === f.id;
                                        const { badgeClass, label } = getBadgeMeta(f.category, f.is_false_positive);

                                        return (
                                            <button
                                                key={f.id}
                                                type='button'
                                                onClick={() => handleSelectFinding(f)}
                                                className={`w-full text-left px-4 py-3.5 border-l-2 transition-colors cursor-pointer ${isSelected
                                                        ? 'bg-panel-hover border-l-amber'
                                                        : 'bg-panel border-l-transparent hover:bg-panel-hover/50'
                                                    } ${f.is_false_positive ? 'opacity-65' : ''}`}
                                            >
                                                <div className='flex items-center justify-between gap-2'>
                                                    <span className={`font-mono text-xs font-medium truncate ${f.is_false_positive ? 'line-through text-muted' : 'text-ink'}`}>
                                                        {f.file_path}:{f.line_number}
                                                    </span>
                                                    <span className={`px-1.5 py-0.5 rounded font-mono text-xs shrink-0 ${badgeClass}`}>
                                                        {f.algorithm}
                                                    </span>
                                                </div>
                                                <div className='flex items-center justify-between gap-2 mt-1.5 font-mono text-xs text-muted'>
                                                    <span className='truncate'>{f.category}</span>
                                                    <span className='shrink-0'>
                                                        {label}
                                                    </span>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </section>

                        {/* Right: Migration Inspector */}
                        <section className='lg:col-span-7 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto bg-panel border border-hairline rounded-md overflow-hidden'>
                            {!activeFinding ? (
                                <div className='px-5 py-12 text-center text-xs font-mono text-muted'>
                                    Select a finding to inspect.
                                </div>
                            ) : (
                                <>
                                    <div className='px-5 py-3.5 bg-panel-hover/60 border-b border-hairline flex flex-wrap items-center justify-between gap-2'>
                                        <div className='min-w-0'>
                                            <p className='text-xs font-mono uppercase tracking-wider text-muted'>
                                                Migration Inspector
                                            </p>
                                            <h2 className='font-mono text-sm font-medium text-ink truncate mt-0.5'>
                                                {activeFinding.file_path}:{activeFinding.line_number}
                                            </h2>
                                        </div>
                                        <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded font-mono text-xs ${getBadgeMeta(activeFinding.category, activeFinding.is_false_positive).badgeClass}`}>
                                            <ShieldAlert size={12} />
                                            {activeFinding.algorithm}
                                        </span>
                                    </div>
                                    <div className='p-5 space-y-4'>
                                        {/* Flagged snippet */}
                                        <div className='bg-code border border-hairline rounded-md overflow-hidden'>
                                            <div className='px-3 py-1.5 border-b border-hairline font-mono text-xs text-muted flex items-center justify-between'>
                                                <span>flagged line</span>
                                                <span>L{activeFinding.line_number}</span>
                                            </div>
                                            <pre className='p-3 font-mono text-xs text-danger overflow-x-auto leading-relaxed'>
                                                {activeFinding.line_content}
                                            </pre>
                                        </div>

                                        {activeFinding.agent_explanation && (
                                            <div className='space-y-1'>
                                                <p className='text-xs font-mono uppercase tracking-wider text-muted'>
                                                    Assessment
                                                </p>
                                                <p className='text-sm text-ink leading-relaxed'>
                                                    {activeFinding.agent_explanation}
                                                </p>
                                            </div>
                                        )}

                                        {activeFinding.suggested_explanation && (
                                            <div className='space-y-1'>
                                                <p className='text-xs font-mono uppercase tracking-wider text-muted'>
                                                    Suggested Approach
                                                </p>
                                                <p className='text-sm text-ink leading-relaxed'>
                                                    {activeFinding.suggested_explanation}
                                                </p>
                                            </div>
                                        )}

                                        {error && (
                                            <div className='px-3 py-2.5 rounded-md bg-danger/10 border border-danger/30 text-xs text-danger font-mono'>
                                                {error}
                                            </div>
                                        )}

                                        {/* Plan trigger */}
                                        <div className='pt-2 border-t border-hairline flex items-center justify-between gap-3'>
                                            <span className='font-mono text-xs text-muted'>
                                                category: {activeFinding.category}
                                            </span>
                                            <button
                                                type='button'
                                                disabled={isPlanning}
                                                onClick={() => handlePlanMigration(activeFinding)}
                                                className='inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-amber hover:bg-amber-hover text-canvas text-xs font-semibold transition-colors disabled:opacity-60 cursor-pointer'
                                            >
                                                {isPlanning ? (
                                                    <Loader2 size={13} className='animate-spin' />
                                                ) : (
                                                    <Wrench size={13} />
                                                )}
                                                {isPlanning ? 'Planning...' : 'Plan Migration'}
                                            </button>
                                        </div>

                                        {/* Migration Plan */}
                                        {isActiveFindingPlanned && plan && (
                                            <div className='pt-4 border-t border-hairline space-y-4'>
                                                <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
                                                    <div className='p-3 bg-code border border-hairline rounded-md'>
                                                        <p className='font-mono text-xs uppercase text-muted'>
                                                            Library Required
                                                        </p>
                                                        <p className='font-mono text-xs font-medium text-ink mt-1'>
                                                            {plan.library_required}
                                                        </p>
                                                    </div>
                                                    <div className='p-3 bg-code border border-hairline rounded-md'>
                                                        <p className='font-mono text-xs uppercase text-muted'>
                                                            Complexity
                                                        </p>
                                                        <p className='font-mono text-xs font-medium text-amber uppercase mt-1'>
                                                            {plan.complexity}
                                                        </p>
                                                    </div>
                                                </div>

                                                {(activeFinding.category === 'QUANTUM_VULNERABLE' || plan.complexity.toUpperCase() !== 'LOW') && (
                                                    <div className='px-3 py-2.5 rounded-md bg-amber/10 border border-amber/30 text-xs text-amber'>
                                                        Single-file draft only — verify cross-file callers, key serialization formats, and target-repo tests before merging.
                                                    </div>
                                                )}

                                                <p className='text-sm text-ink leading-relaxed'>
                                                    {plan.explanation}
                                                </p>
                                                <div className='bg-code border border-hairline rounded-md overflow-hidden'>
                                                    <div className='px-3 py-1.5 border-b border-hairline font-mono text-xs text-muted'>
                                                        proposed file content
                                                    </div>
                                                    <pre className='p-3 font-mono text-xs text-ink overflow-x-auto leading-relaxed max-h-80'>
                                                        {plan.migrated_file_content}
                                                    </pre>
                                                </div>
                                                <div className='flex justify-end'>
                                                    <button
                                                        type='button'
                                                        disabled={isExecuting}
                                                        onClick={handleExecuteMigration}
                                                        className='inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-teal text-canvas text-xs font-semibold hover:opacity-90 transition-opacity disabled:opacity-60 cursor-pointer'
                                                    >
                                                        {isExecuting ? (
                                                            <Loader2 size={13} className='animate-spin' />
                                                        ) : (
                                                            <GitBranch size={13} />
                                                        )}
                                                        {isExecuting ? 'Pushing...' : 'Approve & Push to GitHub'}
                                                    </button>
                                                </div>
                                            </div>
                                        )}

                                        {/* Execution Result & Colorized Diff */}
                                        {isActiveFindingPlanned && execResult && (
                                            <div className='pt-4 border-t border-hairline space-y-3'>
                                                <div className={`px-4 py-3 rounded-md border text-xs space-y-1 ${execResult.success
                                                        ? 'bg-teal/10 border-teal/30 text-teal'
                                                        : 'bg-danger/10 border-danger/30 text-danger'
                                                    }`}>
                                                    <p className='font-medium'>{execResult.message}</p>

                                                    {execResult.branch && (
                                                        <div className='flex flex-wrap items-center justify-between gap-2'>
                                                            <p className='font-mono'>branch: {execResult.branch}</p>
                                                            {execResult.repo && (
                                                                <a
                                                                    href={`https://github.com/${execResult.repo}/tree/${execResult.branch}`}
                                                                    target='_blank'
                                                                    rel='noreferrer'
                                                                    className='inline-flex items-center gap-1 font-mono text-xs underline hover:opacity-80'
                                                                >
                                                                    View on GitHub
                                                                    <ExternalLink size={11} />
                                                                </a>
                                                            )}
                                                        </div>
                                                    )}

                                                    {execResult.error && (
                                                        <p className='font-mono'>{execResult.error}</p>
                                                    )}
                                                </div>

                                                {execResult.diff && (
                                                    <div className='bg-code border border-hairline rounded-md overflow-hidden'>
                                                    <div className='px-3 py-1.5 border-b border-hairline flex items-center justify-between gap-2 font-mono text-xs text-muted'>
                                                        <span>unified diff</span>
                                                        <button
                                                            type='button'
                                                            onClick={() => {
                                                                navigator.clipboard.writeText(execResult.diff ?? '');
                                                                setCopiedDiff(true);
                                                                setTimeout(() => setCopiedDiff(false), 1800);
                                                            }}
                                                            className='inline-flex items-center gap-1 text-muted hover:text-ink transition-colors cursor-pointer'
                                                        >
                                                            {copiedDiff ? <Check size={12} className='text-teal' /> : <Copy size={12} />}
                                                            {copiedDiff ? 'Copied' : 'Copy'}
                                                        </button>
                                                    </div>
                                                        <pre className='py-2 font-mono text-xs overflow-x-auto leading-6'>
                                                            {execResult.diff.split('\n').map((line, i) => {
                                                                const isAdd = line.startsWith('+') && !line.startsWith('+++');
                                                                const isDel = line.startsWith('-') && !line.startsWith('---');
                                                                const isHunk = line.startsWith('@@');

                                                                const lineClass = isAdd
                                                                    ? 'bg-teal/10 text-teal'
                                                                    : isDel
                                                                        ? 'bg-danger/10 text-danger'
                                                                        : isHunk
                                                                            ? 'text-amber'
                                                                            : 'text-muted';

                                                                return (
                                                                    <div key={i} className={`px-3 ${lineClass}`}>
                                                                        {line || ' '}
                                                                    </div>
                                                                );
                                                            })}
                                                        </pre>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </>
                            )}
                        </section>
                    </div>
                )}
            </main>
        </div>
    );
};

export default Scans;
