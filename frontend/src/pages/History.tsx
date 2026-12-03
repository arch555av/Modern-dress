import React, { useState } from 'react';
import { PageHeader } from '../components/layout/PageHeader';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { studioToast } from '../components/ui/Toast';
import { MOCK_TRY_ON_HISTORY } from '../data/mockData';
import { TryOnJob } from '../types';
import { Clock, RefreshCw, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';

export const History: React.FC = () => {
  const [historyJobs, setHistoryJobs] = useState<TryOnJob[]>(MOCK_TRY_ON_HISTORY);
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'COMPLETED' | 'FAILED'>('ALL');

  const filteredJobs = historyJobs.filter((job) => {
    if (statusFilter === 'ALL') return true;
    return job.status === statusFilter;
  });

  const handleDelete = (id: string) => {
    setHistoryJobs((prev) => prev.filter((j) => j.id !== id));
    studioToast.info('Fitting job record deleted from timeline');
  };

  return (
    <div className="space-y-8">
      <PageHeader
        category="Atelier Chronology"
        title="Try-On History"
        subtitle="Chronological record of every digital fitting calculation, drape simulation, and silhouette iteration."
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setStatusFilter('ALL')}
              className={`px-3 py-1.5 rounded-sm text-xs font-medium uppercase tracking-wider transition-colors cursor-pointer ${
                statusFilter === 'ALL'
                  ? 'bg-[#C9A96E] text-zinc-950'
                  : 'bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white'
              }`}
            >
              All Runs
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('COMPLETED')}
              className={`px-3 py-1.5 rounded-sm text-xs font-medium uppercase tracking-wider transition-colors cursor-pointer ${
                statusFilter === 'COMPLETED'
                  ? 'bg-[#C9A96E] text-zinc-950'
                  : 'bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white'
              }`}
            >
              Successful
            </button>
          </div>
        }
      />

      {filteredJobs.length === 0 ? (
        <EmptyState
          title="No fitting history found"
          description="Initiate your first digital try-on session in the Fitting Studio."
          actionLabel="Open Fitting Studio"
          onAction={() => window.location.href = '/studio'}
        />
      ) : (
        <div className="space-y-4">
          {filteredJobs.map((job) => (
            <Card
              key={job.id}
              padding="none"
              className="p-4 sm:p-6 bg-zinc-900/40 border-zinc-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 hover:border-zinc-700 transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className="w-16 h-20 bg-zinc-950 rounded-sm overflow-hidden shrink-0 border border-zinc-800">
                  <img
                    src={job.resultImageUrl || job.userImageUrl}
                    alt="Job output"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge variant={job.status === 'COMPLETED' ? 'accent' : 'rose'}>
                      {job.status}
                    </Badge>
                    <span className="text-[11px] font-mono text-zinc-500">
                      ID: {job.id}
                    </span>
                  </div>
                  <h3 className="font-serif text-base font-medium text-zinc-100">
                    {job.garment?.name || 'Tailored Silhouettes Fit'}
                  </h3>
                  <div className="flex items-center gap-4 text-xs text-zinc-400">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-zinc-500" />
                      {new Date(job.createdAt).toLocaleDateString()} at{' '}
                      {new Date(job.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <span>• {job.processingTimeMs ? `${job.processingTimeMs / 1000}s compute` : '12.4s'}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto justify-end border-t sm:border-t-0 pt-3 sm:pt-0 border-zinc-800">
                <Link to={`/studio?garmentId=${job.garmentId}`}>
                  <Button
                    variant="secondary"
                    size="sm"
                    leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
                  >
                    Re-Run Fit
                  </Button>
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(job.id)}
                  className="p-2 text-zinc-500 hover:text-rose-400 transition-colors"
                  title="Remove record"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
