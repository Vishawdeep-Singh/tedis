'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { ConnectionForm } from '../components/connection-form';
import { Dashboard } from '../components/dashboard';
import { useConnectionStore } from '../lib/connection-store';
import { disconnectFromRedis } from '../lib/api';
import toast from 'react-hot-toast';

export default function Home() {
  const { isConnected, disconnect } = useConnectionStore();

  const disconnectMutation = useMutation({
    mutationFn: disconnectFromRedis,
    onSuccess: (data) => {
      if (data.success) {
        disconnect();
        toast.success('Disconnected from Redis successfully');
      } else {
        toast.error(data.error || 'Failed to disconnect');
      }
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Disconnect failed');
    },
  });

  const handleDisconnect = () => {
    disconnectMutation.mutate();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-gray-900">Tedis</h1>
              <span className="ml-2 text-sm text-gray-500">Redis Queue Monitor</span>
            </div>
            {isConnected && (
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm text-gray-600">Connected</span>
                </div>
                <button
                  onClick={handleDisconnect}
                  disabled={disconnectMutation.isPending}
                  className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                >
                  {disconnectMutation.isPending ? 'Disconnecting...' : 'Disconnect'}
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!isConnected ? (
          <div className="max-w-md mx-auto">
            <ConnectionForm />
          </div>
        ) : (
          <Dashboard />
        )}
      </main>
    </div>
  );
}