import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
});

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
    // Redis server details on the remote SSH server
    redisHost?: string;
    redisPort?: number;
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

// Redis connection APIs
export const connectToRedis = async (config: RedisConfig) => {
  const response = await api.post('/redis/connect', config);
  return response.data;
};

export const disconnectFromRedis = async () => {
  const response = await api.post('/redis/disconnect');
  return response.data;
};

export const testRedisConnection = async () => {
  const response = await api.get('/redis/test');
  return response.data;
};

export const getRedisInfo = async () => {
  const response = await api.get('/redis/info');
  return response.data;
};

// Queue monitoring APIs
export const getQueues = async (): Promise<{ queues: QueueInfo[] }> => {
  const response = await api.get('/queues');
  return response.data;
};

export const getQueueDetails = async (name: string): Promise<QueueInfo> => {
  const response = await api.get(`/queues/${name}`);
  return response.data;
};

export const getQueueJobs = async (name: string, state: string): Promise<{ jobs: JobInfo[] }> => {
  const response = await api.get(`/queues/${name}/jobs/${state}`);
  return response.data;
};

export const deleteJob = async (queueName: string, jobId: string): Promise<{ success: boolean }> => {
  const response = await api.delete(`/queues/${queueName}/jobs/${jobId}`);
  return response.data;
};

export const retryJob = async (queueName: string, jobId: string): Promise<{ success: boolean }> => {
  const response = await api.post(`/queues/${queueName}/jobs/${jobId}/retry`);
  return response.data;
};

export default api;