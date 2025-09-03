import { Router } from 'express';
import { queueMonitor } from '../services/queue-monitor';
import { QueueInfo } from '../types';

const router = Router();

// Get all queues
router.get('/', async (req, res) => {
  try {
    const queueNames = await queueMonitor.getQueueNames();
    const queues: QueueInfo[] = [];
    
    for (const name of queueNames) {
      const info = await queueMonitor.getQueueInfo(name);
      if (info) {
        queues.push(info);
      }
    }
    
    res.json({ queues });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Get queue details
router.get('/:name', async (req, res) => {
  try {
    const { name } = req.params;
    const queueInfo = await queueMonitor.getQueueInfo(name);
    
    if (!queueInfo) {
      return res.status(404).json({
        success: false,
        error: 'Queue not found'
      });
    }
    
    res.json(queueInfo);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Get jobs by state
router.get('/:name/jobs/:state', async (req, res) => {
  try {
    const { name, state } = req.params;
    const { start = 0, end = 50 } = req.query;
    
    const jobs = await queueMonitor.getJobs(
      name, 
      state, 
      Number(start), 
      Number(end)
    );
    
    res.json({ jobs });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Delete a job
router.delete('/:name/jobs/:jobId', async (req, res) => {
  try {
    const { name, jobId } = req.params;
    const success = await queueMonitor.removeJob(name, jobId);
    
    res.json({ success });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Retry a failed job
router.post('/:name/jobs/:jobId/retry', async (req, res) => {
  try {
    const { name, jobId } = req.params;
    const success = await queueMonitor.retryJob(name, jobId);
    
    res.json({ success });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export default router;