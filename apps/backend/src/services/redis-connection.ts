import { createClient, RedisClientType } from 'redis';
import { NodeSSH } from 'node-ssh';
import { RedisConfig } from '../types';

class RedisConnectionManager {
  private client: RedisClientType | null = null;
  private sshClient: NodeSSH | null = null;
  private connectionConfig: RedisConfig | null = null;

  async connect(config: RedisConfig): Promise<{ success: boolean; message?: string; error?: string }> {
    try {
      // Disconnect existing connection if any
      if (this.client) {
        await this.disconnect();
      }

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
    
    // Connect to SSH server
    const sshConfig: any = {
      host: config.ssh.host,
      port: config.ssh.port || 22,
      username: config.ssh.username,
    };

    if (config.ssh.password) {
      sshConfig.password = config.ssh.password;
    }

    if (config.ssh.privateKey) {
      sshConfig.privateKey = config.ssh.privateKey;
    }

    await this.sshClient.connect(sshConfig);

    // Create SSH tunnel
    const localPort = 16379 + Math.floor(Math.random() * 1000); // Random port to avoid conflicts
    // Use redisHost/redisPort from SSH config, or fallback to main host/port
    const redisHost = config.ssh.redisHost || config.host || "localhost";
    const redisPort = config.ssh.redisPort || config.port || 6379;

    console.log(`Creating SSH tunnel: localhost:${localPort} -> ${config.ssh.host}:${config.ssh.port} -> ${redisHost}:${redisPort}`);

    // Forward local port to Redis server through SSH tunnel
    await this.sshClient.forwardOut("127.0.0.1", localPort, redisHost, redisPort);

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
    
    this.client.on("error", (err) => {
      console.error("Redis client error:", err);
    });

    await this.client.connect();
  }

  async disconnect(): Promise<{ success: boolean; message?: string; error?: string }> {
    try {
      if (this.client) {
        await this.client.disconnect();
        this.client = null;
      }
      
      if (this.sshClient) {
        this.sshClient.dispose();
        this.sshClient = null;
      }

      this.connectionConfig = null;
      return { success: true, message: "Disconnected from Redis successfully" };
    } catch (error) {
      console.error("Redis disconnect error:", error);
      return { success: false, error: error instanceof Error ? error.message : "Unknown error" };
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

  getConnectionConfig(): RedisConfig | null {
    return this.connectionConfig;
  }
}

// Global connection manager instance
export const redisManager = new RedisConnectionManager();