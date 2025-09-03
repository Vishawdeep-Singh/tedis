'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { connectToRedis, RedisConfig } from '../lib/api';
import { useConnectionStore } from '../lib/connection-store';
import toast from 'react-hot-toast';

export function ConnectionForm() {
  const { setConnected } = useConnectionStore();
  const [config, setConfig] = useState<RedisConfig>({
    host: 'localhost',
    port: 6379,
    password: '',
    db: 0,
  });
  const [useSSH, setUseSSH] = useState(false);
  const [useURL, setUseURL] = useState(false);
  const [sshAuthMethod, setSshAuthMethod] = useState<'password' | 'key'>('password');

  const connectMutation = useMutation({
    mutationFn: connectToRedis,
    onSuccess: (data) => {
      if (data.success) {
        setConnected(true, config);
        toast.success('Connected to Redis successfully!');
      } else {
        toast.error(data.error || 'Failed to connect to Redis');
      }
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Connection failed');
    },
  });

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const privateKey = e.target?.result as string;
        setConfig({
          ...config,
          ssh: { ...config.ssh, privateKey } as any
        });
      };
      reader.readAsText(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    connectMutation.mutate(config);
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-xl font-semibold mb-4">Connect to Redis</h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex space-x-4">
          <label className="flex items-center">
            <input
              type="radio"
              checked={!useURL}
              onChange={() => setUseURL(false)}
              className="mr-2"
            />
            Host/Port
          </label>
          <label className="flex items-center">
            <input
              type="radio"
              checked={useURL}
              onChange={() => setUseURL(true)}
              className="mr-2"
            />
            Redis URL
          </label>
        </div>

        {useURL ? (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Redis URL
            </label>
            <input
              type="text"
              value={config.url || ''}
              onChange={(e) => setConfig({ ...config, url: e.target.value })}
              placeholder="redis://localhost:6379"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {useSSH ? 'Redis Host (on remote server)' : 'Redis Host'}
              </label>
              <input
                type="text"
                value={config.host}
                onChange={(e) => setConfig({ ...config, host: e.target.value })}
                placeholder={useSSH ? 'localhost' : 'localhost'}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {useSSH && (
                <p className="text-xs text-gray-500 mt-1">
                  Usually "localhost" if Redis is on the same server as SSH
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Redis Port
              </label>
              <input
                type="number"
                value={config.port}
                onChange={(e) => setConfig({ ...config, port: parseInt(e.target.value) })}
                placeholder="6379"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Redis Password (optional)
          </label>
          <input
            type="password"
            value={config.password || ''}
            onChange={(e) => setConfig({ ...config, password: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Database
          </label>
          <input
            type="number"
            value={config.db || 0}
            onChange={(e) => setConfig({ ...config, db: parseInt(e.target.value) })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={useSSH}
              onChange={(e) => setUseSSH(e.target.checked)}
              className="mr-2"
            />
            Use SSH Tunnel
          </label>
        </div>

        {useSSH && (
          <div className="space-y-3 p-4 bg-gray-50 rounded-md">
            <h3 className="font-medium">SSH Server Configuration</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  SSH Host
                </label>
                <input
                  type="text"
                  value={config.ssh?.host || ''}
                  onChange={(e) => setConfig({
                    ...config,
                    ssh: { ...config.ssh, host: e.target.value } as any
                  })}
                  placeholder="your-server.com"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  SSH Port
                </label>
                <input
                  type="number"
                  value={config.ssh?.port || 22}
                  onChange={(e) => setConfig({
                    ...config,
                    ssh: { ...config.ssh, port: parseInt(e.target.value) } as any
                  })}
                  placeholder="22"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                SSH Username
              </label>
              <input
                type="text"
                value={config.ssh?.username || ''}
                onChange={(e) => setConfig({
                  ...config,
                  ssh: { ...config.ssh, username: e.target.value } as any
                })}
                placeholder="ubuntu"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                SSH Authentication Method
              </label>
              <div className="flex space-x-4">
                <label className="flex items-center">
                  <input
                    type="radio"
                    checked={sshAuthMethod === 'password'}
                    onChange={() => setSshAuthMethod('password')}
                    className="mr-2"
                  />
                  Password
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    checked={sshAuthMethod === 'key'}
                    onChange={() => setSshAuthMethod('key')}
                    className="mr-2"
                  />
                  Private Key File
                </label>
              </div>
            </div>

            {sshAuthMethod === 'password' ? (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  SSH Password
                </label>
                <input
                  type="password"
                  value={config.ssh?.password || ''}
                  onChange={(e) => setConfig({
                    ...config,
                    ssh: { ...config.ssh, password: e.target.value } as any
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            ) : (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Private Key File
                </label>
                <input
                  type="file"
                  accept=".pem,.key,.ppk,*"
                  onChange={handleFileUpload}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Upload your private key file (PEM, OpenSSH, or PPK format)
                </p>
                {config.ssh?.privateKey && (
                  <p className="text-xs text-green-600 mt-1">
                    ✓ Private key loaded ({config.ssh.privateKey.length} characters)
                  </p>
                )}
              </div>
            )}

            <div className="bg-blue-50 p-3 rounded-md">
              <h4 className="text-sm font-medium text-blue-800 mb-1">SSH Tunnel Info</h4>
              <p className="text-xs text-blue-700">
                This creates a secure tunnel: Your Computer → SSH Server → Redis Server
              </p>
              <p className="text-xs text-blue-600 mt-1">
                • SSH Host: The server you can SSH into<br/>
                • Redis Host: Where Redis runs (usually "localhost" if on same server)
              </p>
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={connectMutation.isPending}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {connectMutation.isPending ? 'Connecting...' : 'Connect'}
        </button>
      </form>
    </div>
  );
}