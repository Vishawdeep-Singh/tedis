import { Router } from 'express';
import { redisManager } from '../services/redis-connection';
import { RedisConfig } from '../types';

const router = Router();

// Connect to Redis
router.post('/connect', async (req, res) => {
  try {
    const config: RedisConfig = req.body;
    const result = await redisManager.connect(config);
    res.json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Disconnect from Redis
router.post('/disconnect', async (req, res) => {
  try {
    await redisManager.disconnect();
    res.json({ success: true, message: 'Disconnected from Redis' });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Test Redis connection
router.get('/test', async (req, res) => {
  try {
    const result = await redisManager.testConnection();
    res.json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Get Redis connection info
router.get('/info', async (req, res) => {
  try {
    const info = {
      connected: redisManager.isConnected(),
      config: redisManager.isConnected() ? redisManager.getConnectionConfig() : null,
    };
    res.json(info);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export default router;