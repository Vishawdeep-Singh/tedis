'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface RedisConfig {
  host: string;
  port: number;
  password?: string;
  db?: number;
  url?: string;
  ssh?: {
    host: string;
    port: number;
    username: string;
    password?: string;
    privateKey?: string;
  };
}

interface ConnectionState {
  isConnected: boolean;
  config: RedisConfig | null;
  setConnected: (connected: boolean, config?: RedisConfig) => void;
  disconnect: () => void;
}

export const useConnectionStore = create<ConnectionState>()(
  persist(
    (set) => ({
      isConnected: false,
      config: null,
      setConnected: (connected, config) => 
        set({ isConnected: connected, config: config || null }),
      disconnect: () => set({ isConnected: false, config: null }),
    }),
    {
      name: 'redis-connection',
    }
  )
);