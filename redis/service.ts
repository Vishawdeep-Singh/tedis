import { api } from "encore.dev/api";
import { secret } from "encore.dev/config";
import { createClient, RedisClientType } from "redis";
import { NodeSSH } from "node-ssh";
import { RedisConfig } from "../encore.app";

// Redis connection service
class RedisConnectionManager {
  private client: RedisClientType | null = null;
  private sshClient: NodeSSH | null = null;
  private connectionConfig: RedisConfig | null = null;

  async connect(config: RedisConfig): Promise<{ success: boolean; message?: string; error?: string }> {
    try {
      this.connectionConfig = config;
      
      if (config.ssh) {
        await this.connectViaSSH(config);
      } else {
        await this.connectDirect(config);
      }
      
      return { success: true, message: "Connected to Redis successfully" };
    } catch (error) {
      console.error("Redis connection error:", error);
      return { success: false, error: error instanceof Error ? error.message : "Unknown error" };
    }
  }

  private async connectDirect(config: RedisConfig) {
    const clientConfig: any = {
      url: config.url || `redis://${config.host}:${config.port}`,
    };

    if (config.password) {
      clientConfig.password = config.password;
    }

    if (config.db) {
      clientConfig.database = config.db;
    }

    this.client = createClient(clientConfig);
    
    this.client.on("error", (err) => {
      console.error("Redis client error:", err);
    });

    await this.client.connect();
  }

  private async connectViaSSH(config: RedisConfig) {
    if (!config.ssh) throw new Error("SSH config is required");
    
    this.sshClient = new NodeSSH();
    
    await this.sshClient.connect({
      host: config.ssh.host,
      port: config.ssh.port || 22,
      username: config.ssh.username,
      password: config.ssh.password,
      privateKey: config.ssh.privateKey,
    });

    // Create SSH tunnel
    const localPort = 16379;
    const redisHost = config.host || "localhost";
    const redisPort = config.port || 6379;

    await this.sshClient.forwardIn("127.0.0.1", localPort, redisHost, redisPort);

    // Connect to Redis through tunnel
    const clientConfig: any = {
      host: "127.0.0.1",
      port: localPort,
    };

    if (config.password) {
      clientConfig.password = config.password;
    }

    if (config.db) {
      clientConfig.database = config.db;
    }

    this.client = createClient(clientConfig);
    await this.client.connect();
  }

  async disconnect() {
    if (this.client) {
      await this.client.disconnect();
      this.client = null;
    }
    
    if (this.sshClient) {
      this.sshClient.dispose();
      this.sshClient = null;
    }
  }

  getClient(): RedisClientType | null {
    return this.client;
  }

  isConnected(): boolean {
    return this.client?.isReady || false;
  }

  async testConnection(): Promise<{ success: boolean; message?: string; error?: string }> {
    try {
      if (!this.client) {
        throw new Error("No Redis client available");
      }
      
      await this.client.ping();
      return { success: true, message: "Redis connection is healthy" };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : "Unknown error" };
    }
  }
}

// Global connection manager instance
const redisManager = new RedisConnectionManager();

// API endpoints
export const connectToRedis = api(
  { method: "POST", path: "/redis/connect" },
  async (config: RedisConfig): Promise<{ success: boolean; message?: string; error?: string }> => {
    return await redisManager.connect(config);
  }
);

export const disconnectFromRedis = api(
  { method: "POST", path: "/redis/disconnect" },
  async (): Promise<{ success: boolean; message: string }> => {
    await redisManager.disconnect();
    return { success: true, message: "Disconnected from Redis" };
  }
);

export const testRedisConnection = api(
  { method: "GET", path: "/redis/test" },
  async (): Promise<{ success: boolean; message?: string; error?: string }> => {
    return await redisManager.testConnection();
  }
);

export const getRedisInfo = api(
  { method: "GET", path: "/redis/info" },
  async (): Promise<{ connected: boolean; config?: RedisConfig }> => {
    return {
      connected: redisManager.isConnected(),
      config: redisManager.isConnected() ? redisManager["connectionConfig"] : undefined,
    };
  }
);

// Export manager for use in other services
export { redisManager };