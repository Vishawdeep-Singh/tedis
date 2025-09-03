'use client';

import { QueueInfo } from '../lib/api';

interface QueueCardProps {
  queue: QueueInfo;
  onClick: () => void;
  isSelected: boolean;
}

export function QueueCard({ queue, onClick, isSelected }: QueueCardProps) {
  const totalJobs = queue.waiting + queue.active + queue.completed + queue.failed + queue.delayed;

  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-lg shadow-md p-6 cursor-pointer transition-all duration-200 hover:shadow-lg ${
        isSelected ? 'ring-2 ring-blue-500' : ''
      }`}
    >
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-lg font-semibold text-gray-900 truncate">{queue.name}</h3>
        {queue.paused && (
          <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full">
            Paused
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-600">{queue.waiting}</div>
          <div className="text-sm text-gray-500">Waiting</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-green-600">{queue.active}</div>
          <div className="text-sm text-gray-500">Active</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-gray-600">{queue.completed}</div>
          <div className="text-sm text-gray-500">Completed</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-red-600">{queue.failed}</div>
          <div className="text-sm text-gray-500">Failed</div>
        </div>
      </div>

      {queue.delayed > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="text-center">
            <div className="text-lg font-semibold text-orange-600">{queue.delayed}</div>
            <div className="text-sm text-gray-500">Delayed</div>
          </div>
        </div>
      )}

      <div className="mt-4 pt-4 border-t border-gray-200">
        <div className="text-center">
          <div className="text-sm text-gray-500">Total Jobs</div>
          <div className="text-lg font-semibold text-gray-900">{totalJobs}</div>
        </div>
      </div>
    </div>
  );
}