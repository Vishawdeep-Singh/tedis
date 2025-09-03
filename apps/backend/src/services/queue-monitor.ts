import { redisManager } from './redis-connection';
import { QueueInfo, JobInfo } from '../types';

class QueueMonitor {
  async getQueueNames(): Promise<string[]> {
    const client = redisManager.getClient();
    if (!client) {
      throw new Error("Redis client not connected");
    }

    try {
      // Get all Bull queue keys
      const keys = await client.keys("bull:*");
      const queueNames = new Set<string>();
      
      keys.forEach(key => {
        const parts = key.split(":");
        if (parts.length >= 2) {
          queueNames.add(parts[1]);
        }
      });

      return Array.from(queueNames);
    } catch (error) {
      console.error("Error getting queue names:", error);
      return [];
    }
  }

  async getQueueInfo(queueName: string): Promise<QueueInfo | null> {
    const client = redisManager.getClient();
    if (!client) {
      throw new Error("Redis client not connected");
    }

    try {
      const [waiting, active, completed, failed, delayed] = await Promise.all([
        client.lLen(`bull:${queueName}:waiting`),
        client.lLen(`bull:${queueName}:active`),
        client.zCard(`bull:${queueName}:completed`),
        client.zCard(`bull:${queueName}:failed`),
        client.zCard(`bull:${queueName}:delayed`),
      ]);

      // Check if queue is paused
      const pausedKey = `bull:${queueName}:meta:paused`;
      const paused = await client.exists(pausedKey);

      return {
        name: queueName,
        waiting,
        active,
        completed,
        failed,
        delayed,
        paused: paused === 1,
      };
    } catch (error) {
      console.error(`Error getting queue info for ${queueName}:`, error);
      return null;
    }
  }

  async getJobs(queueName: string, state: string, start: number = 0, end: number = 50): Promise<JobInfo[]> {
    const client = redisManager.getClient();
    if (!client) {
      throw new Error("Redis client not connected");
    }

    try {
      let jobIds: string[] = [];
      
      if (state === "waiting") {
        jobIds = await client.lRange(`bull:${queueName}:waiting`, start, end);
      } else if (state === "active") {
        jobIds = await client.lRange(`bull:${queueName}:active`, start, end);
      } else if (state === "completed") {
        const results = await client.zRangeWithScores(`bull:${queueName}:completed`, start, end, { REV: true });
        jobIds = results.map((r: any) => r.value.toString());
      } else if (state === "failed") {
        const results = await client.zRangeWithScores(`bull:${queueName}:failed`, start, end, { REV: true });
        jobIds = results.map((r: any) => r.value.toString());
      } else if (state === "delayed") {
        const results = await client.zRangeWithScores(`bull:${queueName}:delayed`, start, end, { REV: true });
        jobIds = results.map((r: any) => r.value.toString());
      }

      const jobs: JobInfo[] = [];
      
      for (const jobId of jobIds) {
        const jobKey = `bull:${queueName}:${jobId}`;
        const jobData = await client.hGetAll(jobKey);
        
        if (jobData && Object.keys(jobData).length > 0) {
          jobs.push({
            id: jobId,
            name: jobData.name || "Unknown",
            data: jobData.data ? JSON.parse(jobData.data) : {},
            progress: parseInt(jobData.progress || "0"),
            state: state as any,
            createdAt: new Date(parseInt(jobData.timestamp || "0")),
            processedAt: jobData.processedOn ? new Date(parseInt(jobData.processedOn)) : undefined,
            finishedAt: jobData.finishedOn ? new Date(parseInt(jobData.finishedOn)) : undefined,
            failedReason: jobData.failedReason,
          });
        }
      }

      return jobs;
    } catch (error) {
      console.error(`Error getting jobs for ${queueName}:`, error);
      return [];
    }
  }

  async removeJob(queueName: string, jobId: string): Promise<boolean> {
    const client = redisManager.getClient();
    if (!client) {
      throw new Error("Redis client not connected");
    }

    try {
      const jobKey = `bull:${queueName}:${jobId}`;
      const result = await client.del(jobKey);
      
      // Also remove from state lists/sets
      await Promise.all([
        client.lRem(`bull:${queueName}:waiting`, 0, jobId),
        client.lRem(`bull:${queueName}:active`, 0, jobId),
        client.zRem(`bull:${queueName}:completed`, jobId),
        client.zRem(`bull:${queueName}:failed`, jobId),
        client.zRem(`bull:${queueName}:delayed`, jobId),
      ]);

      return result > 0;
    } catch (error) {
      console.error(`Error removing job ${jobId} from ${queueName}:`, error);
      return false;
    }
  }

  async retryJob(queueName: string, jobId: string): Promise<boolean> {
    const client = redisManager.getClient();
    if (!client) {
      throw new Error("Redis client not connected");
    }

    try {
      // Move job from failed to waiting
      await client.zRem(`bull:${queueName}:failed`, jobId);
      await client.lPush(`bull:${queueName}:waiting`, jobId);
      
      // Update job status
      const jobKey = `bull:${queueName}:${jobId}`;
      await client.hDel(jobKey, ["failedReason", "finishedOn"]);
      
      return true;
    } catch (error) {
      console.error(`Error retrying job ${jobId} from ${queueName}:`, error);
      return false;
    }
  }
}

// Global queue monitor instance
export const queueMonitor = new QueueMonitor();