const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

// Health check endpoint
router.get('/', async (req, res) => {
  try {
    const health = {
      status: 'ok',
      timestamp: new Date().toISOString(),
      services: {
        database: 'checking...',
        ipfs: 'checking...',
        blockchain: 'checking...'
      }
    };

    // Check database connection
    if (mongoose.connection.readyState === 1) {
      health.services.database = 'connected';
    } else {
      health.services.database = 'disconnected';
    }

    // Check IPFS availability
    try {
      const axios = require('axios');
      const ipfsUrl = process.env.IPFS_API_URL || 'http://localhost:5001';
      await axios.get(`${ipfsUrl}/api/v0/version`, { timeout: 3000 });
      health.services.ipfs = 'connected';
    } catch (error) {
      health.services.ipfs = 'disconnected';
    }

    // Check blockchain availability
    try {
      const blockchainService = require('../blockchain/contract');
      if (blockchainService.contract) {
        health.services.blockchain = 'connected';
      } else {
        health.services.blockchain = 'not_initialized';
      }
    } catch (error) {
      health.services.blockchain = 'error';
    }

    // Determine overall status
    const allServicesUp = Object.values(health.services).every(
      status => status === 'connected' || status === 'not_initialized'
    );

    if (allServicesUp) {
      health.status = 'healthy';
    } else {
      health.status = 'degraded';
    }

    res.status(200).json(health);

  } catch (error) {
    res.status(500).json({
      status: 'error',
      timestamp: new Date().toISOString(),
      error: error.message
    });
  }
});

module.exports = router;
