import { api } from "encore.dev/api";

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

export interface QueueInfo {
  name: string;
  waiting: number;
  active: number;
  completed: number;
  failed: number;
  delayed: number;
  paused: boolean;
}

export interface JobInfo {
  id: string;
  name: string;
  data: any;
  progress: number;
  state: 'waiting' | 'active' | 'completed' | 'failed' | 'delayed';
  createdAt: Date;
  processedAt?: Date;
  finishedAt?: Date;
  failedReason?: string;
}

// Health check endpoint
export const ping = api(
  { method: "GET", path: "/ping" },
  async (): Promise<{ message: string }> => {
    return { message: "Tedis Backend is running!" };
  }
);

export * from "./redis/service";
export * from "./queues/service";