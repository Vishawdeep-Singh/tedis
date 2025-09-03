'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getQueues, QueueInfo } from '../lib/api';
import { QueueCard } from './queue-card';
import { QueueDetails } from './queue-details';

export function Dashboard() {
  const [selectedQueue, setSelectedQueue] = useState<string | null>(null);

  const { data: queuesData, isLoading, error, refetch } = useQuery({
    queryKey: ['queues'],
    queryFn: getQueues,
    refetchInterval: 5000, // Refetch every 5 seconds
  });

  const queues = queuesData?.queues || [];

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-md p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-red-800">Error loading queues</h3>
            <div className="mt-2 text-sm text-red-700">
              <p>Failed to fetch queue data. Please check your Redis connection.</p>
            </div>
            <div className="mt-4">
              <button
                onClick={() => refetch()}
                className="bg-red-100 px-3 py-1 rounded-md text-sm font-medium text-red-800 hover:bg-red-200"
              >
                Retry
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Redis Queues</h2>
        <button
          onClick={() => refetch()}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
        >
          Refresh
        </button>
      </div>

      {queues.length === 0 ? (
        <div className="text-center py-12">
          <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
            <path d="M34 40h10v-4a6 6 0 00-10.712-3.714M34 40H14m20 0v-4a9.971 9.971 0 00-.712-3.714M14 40H4v-4a6 6 0 0110.713-3.714M14 40v-4c0-1.313.253-2.566.713-3.714m0 0A10.003 10.003 0 0124 26c4.21 0 7.813 2.602 9.288 6.286" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No queues found</h3>
          <p className="mt-1 text-sm text-gray-500">No Bull queues were detected in your Redis instance.</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {queues.map((queue) => (
            <QueueCard
              key={queue.name}
              queue={queue}
              onClick={() => setSelectedQueue(queue.name)}
              isSelected={selectedQueue === queue.name}
            />
          ))}
        </div>
      )}

      {selectedQueue && (
        <QueueDetails
          queueName={selectedQueue}
          onClose={() => setSelectedQueue(null)}
        />
      )}
    </div>
  );
}