'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getQueueJobs, deleteJob, retryJob, JobInfo } from '../lib/api';
import toast from 'react-hot-toast';

interface QueueDetailsProps {
  queueName: string;
  onClose: () => void;
}

export function QueueDetails({ queueName, onClose }: QueueDetailsProps) {
  const [activeTab, setActiveTab] = useState<'waiting' | 'active' | 'completed' | 'failed' | 'delayed'>('waiting');
  const queryClient = useQueryClient();

  const { data: jobsData, isLoading } = useQuery({
    queryKey: ['jobs', queueName, activeTab],
    queryFn: () => getQueueJobs(queueName, activeTab),
    refetchInterval: 3000, // Refetch every 3 seconds
  });

  const deleteJobMutation = useMutation({
    mutationFn: ({ jobId }: { jobId: string }) => deleteJob(queueName, jobId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs', queueName] });
      queryClient.invalidateQueries({ queryKey: ['queues'] });
      toast.success('Job deleted successfully');
    },
    onError: () => {
      toast.error('Failed to delete job');
    },
  });

  const retryJobMutation = useMutation({
    mutationFn: ({ jobId }: { jobId: string }) => retryJob(queueName, jobId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs', queueName] });
      queryClient.invalidateQueries({ queryKey: ['queues'] });
      toast.success('Job retried successfully');
    },
    onError: () => {
      toast.error('Failed to retry job');
    },
  });

  const jobs = jobsData?.jobs || [];

  const tabs = [
    { key: 'waiting', label: 'Waiting', color: 'text-blue-600' },
    { key: 'active', label: 'Active', color: 'text-green-600' },
    { key: 'completed', label: 'Completed', color: 'text-gray-600' },
    { key: 'failed', label: 'Failed', color: 'text-red-600' },
    { key: 'delayed', label: 'Delayed', color: 'text-orange-600' },
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[80vh] overflow-hidden">
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-xl font-semibold">Queue: {queueName}</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="border-b">
          <nav className="flex space-x-8 px-6">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.key
                    ? `border-current ${tab.color}`
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="overflow-y-auto" style={{ maxHeight: 'calc(80vh - 180px)' }}>
          {isLoading ? (
            <div className="flex justify-center items-center h-32">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : jobs.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">No {activeTab} jobs found</p>
            </div>
          ) : (
            <div className="p-6 space-y-4">
              {jobs.map((job) => (
                <div key={job.id} className="bg-gray-50 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{job.name}</h4>
                      <p className="text-sm text-gray-500">ID: {job.id}</p>
                    </div>
                    <div className="flex space-x-2">
                      {activeTab === 'failed' && (
                        <button
                          onClick={() => retryJobMutation.mutate({ jobId: job.id })}
                          disabled={retryJobMutation.isPending}
                          className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 disabled:opacity-50"
                        >
                          Retry
                        </button>
                      )}
                      <button
                        onClick={() => deleteJobMutation.mutate({ jobId: job.id })}
                        disabled={deleteJobMutation.isPending}
                        className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700 disabled:opacity-50"
                      >
                        Delete
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">Created:</span>
                      <span className="ml-2">{new Date(job.createdAt).toLocaleString()}</span>
                    </div>
                    {job.processedAt && (
                      <div>
                        <span className="text-gray-500">Processed:</span>
                        <span className="ml-2">{new Date(job.processedAt).toLocaleString()}</span>
                      </div>
                    )}
                    {job.finishedAt && (
                      <div>
                        <span className="text-gray-500">Finished:</span>
                        <span className="ml-2">{new Date(job.finishedAt).toLocaleString()}</span>
                      </div>
                    )}
                    {job.progress > 0 && (
                      <div>
                        <span className="text-gray-500">Progress:</span>
                        <span className="ml-2">{job.progress}%</span>
                      </div>
                    )}
                  </div>

                  {job.failedReason && (
                    <div className="mt-2 p-2 bg-red-50 rounded text-sm">
                      <span className="text-red-800 font-medium">Error:</span>
                      <span className="ml-2 text-red-700">{job.failedReason}</span>
                    </div>
                  )}

                  <details className="mt-2">
                    <summary className="text-sm text-gray-600 cursor-pointer">View Job Data</summary>
                    <pre className="mt-2 p-2 bg-gray-100 rounded text-xs overflow-x-auto">
                      {JSON.stringify(job.data, null, 2)}
                    </pre>
                  </details>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}