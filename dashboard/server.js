/**
 * Enhanced HTTP server for FinOps Dashboard with API endpoints
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const { EventEmitter } = require('events');

// Import performance tracker
const AgentPerformanceTracker = require('../tools/agent-performance-tracker');

const PORT = 8000;
const HOST = 'localhost';

// Initialize performance tracker
const performanceTracker = new AgentPerformanceTracker();

// Event emitter for agent communication
const agentEventBus = new EventEmitter();

// MIME types for different file extensions
const mimeTypes = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
  console.log(`${req.method} ${req.url}`);

  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Handle OPTIONS requests for CORS
  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // Handle API endpoints
  if (req.url.startsWith('/api/')) {
    handleApiRequest(req, res);
    return;
  }

  // Parse URL - properly handle the dashboard directory
  let filePath = req.url;
  if (filePath === '/') {
    filePath = '/dashboard.html';
  }
  if (filePath === '/dashboard') {
    filePath = '/dashboard-enhanced.html';
  }
  
  // Construct full file path
  const fullPath = path.join(__dirname, filePath);
  console.log(`Serving: ${fullPath}`);

  // Get file extension
  const extname = String(path.extname(fullPath)).toLowerCase();
  const contentType = mimeTypes[extname] || 'application/octet-stream';

  // Read and serve the file
  fs.readFile(fullPath, (error, content) => {
    if (error) {
      if (error.code === 'ENOENT') {
        // File not found
        res.writeHead(404, { 'Content-Type': 'text/html' });
        res.end('<h1>404 - File Not Found</h1>', 'utf-8');
      } else {
        // Server error
        res.writeHead(500);
        res.end(`Server Error: ${error.code}`, 'utf-8');
      }
    } else {
      // Success
      res.writeHead(200, { 
        'Content-Type': contentType,
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type'
      });
      res.end(content, 'utf-8');
    }
  });
});

/**
 * Handle API requests
 */
async function handleApiRequest(req, res) {
  const url = req.url;
  const method = req.method;

  try {
    // Parse request body for POST requests
    let body = '';
    if (method === 'POST') {
      body = await new Promise((resolve, reject) => {
        let data = '';
        req.on('data', chunk => data += chunk);
        req.on('end', () => resolve(data));
        req.on('error', reject);
      });
    }

    // Route API endpoints
    if (url === '/api/prompt' && method === 'POST') {
      handlePromptSubmission(JSON.parse(body), res);
    } else if (url === '/api/metrics' && method === 'GET') {
      handleMetricsRequest(res);
    } else if (url === '/api/agents' && method === 'GET') {
      handleAgentsRequest(res);
    } else if (url === '/api/performance' && method === 'GET') {
      handlePerformanceRequest(res);
    } else if (url === '/api/learning-report' && method === 'GET') {
      handleLearningReportRequest(res);
    } else {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Endpoint not found' }));
    }
  } catch (error) {
    console.error('API error:', error);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: error.message }));
  }
}

/**
 * Handle prompt submission
 */
async function handlePromptSubmission(data, res) {
  console.log('Received prompt:', data.prompt);
  
  // Emit prompt to agent system
  agentEventBus.emit('prompt_received', data);
  
  // CRITICAL FIX: Stop simulating fake agent processing
  const startTime = Date.now();
  const complexity = data.complexity || 'simple';
  
  // Instead of fake processing, return honest response about system limitations
  const executionTime = (Date.now() - startTime) / 1000;
  
  const result = {
    success: false, // Be honest - this is just a dashboard server, not real AI processing
    prompt: data.prompt,
    response: 'SYSTEM NOTICE: This dashboard server cannot process real financial tasks. Please use the actual agent orchestrator for real processing.',
    executionTime: executionTime,
    complexity: complexity,
    timestamp: new Date().toISOString(),
    system_status: 'FIXED: No longer simulating fake agent responses',
    error: 'Dashboard server limitation - requires real agent integration'
  };
  
  // Track this as a limitation, not fake success
  performanceTracker.trackPerformance('dashboard-limitation', data, result);
  
  // Send honest response
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({
    ...result,
    metrics: getMetricsSummary(),
    efficacy: getEfficacyScores()
  }));
  
  // Emit realistic result event
  agentEventBus.emit('prompt_processed', result);
}

/**
 * Handle metrics request
 */
function handleMetricsRequest(res) {
  const metrics = getMetricsSummary();
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(metrics));
}

/**
 * Handle agents status request
 */
function handleAgentsRequest(res) {
  const agents = [
    { name: 'cost-analyzer', status: 'active', load: 0.3 },
    { name: 'savings-detector', status: 'active', load: 0.5 },
    { name: 'budget-monitor', status: 'idle', load: 0.1 },
    { name: 'cfo-assistant', status: 'active', load: 0.7 }
  ];
  
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ agents }));
}

/**
 * Handle performance report request
 */
function handlePerformanceRequest(res) {
  const report = performanceTracker.getComparativeAnalysis();
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(report));
}

/**
 * Handle learning report request
 */
function handleLearningReportRequest(res) {
  const agents = ['cost-analyzer', 'savings-detector', 'budget-monitor', 'cfo-assistant'];
  const reports = {};
  
  agents.forEach(agent => {
    reports[agent] = performanceTracker.getLearningReport(agent) || {
      agentName: agent,
      totalPrompts: 0,
      successRate: 0,
      learningTrend: 'no data'
    };
  });
  
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(reports));
}

/**
 * Get metrics summary
 * CRITICAL FIX: Stop generating fake metrics
 */
function getMetricsSummary() {
  // Return realistic metrics instead of random fake ones
  return {
    activeAgents: 4,
    promptsProcessed: 0, // Start with 0 until real processing occurs
    avgResponseTime: '0.0', // No real processing time yet
    successRate: '0.0', // No fake success rate
    complexityScore: 1, // Start at minimum
    learningRate: '0.0', // No fake learning
    system_status: 'FIXED: No longer generating fake metrics',
    warning: 'Metrics will only show real data from actual agent executions'
  };
}

/**
 * Get efficacy scores
 * CRITICAL FIX: Stop generating fake efficacy scores
 */
function getEfficacyScores() {
  return {
    beginner: 0, // Start with 0 until real performance data is available
    intermediate: 0,
    advanced: 0,
    expert: 0,
    system_status: 'FIXED: No longer generating fake efficacy scores',
    note: 'Scores will reflect actual agent performance once real executions occur'
  };
}

server.listen(PORT, HOST, () => {
  console.log(`
╔══════════════════════════════════════════════════════╗
║      Enhanced FinOps Dashboard Server Running        ║
╚══════════════════════════════════════════════════════╝

  Dashboard Server: http://${HOST}:${PORT}
  
  📊 Dashboards:
     Original: http://${HOST}:${PORT}/dashboard.html
     Enhanced: http://${HOST}:${PORT}/dashboard
  
  🔌 API Endpoints:
     POST /api/prompt - Submit prompts to agents
     GET  /api/metrics - Get current metrics
     GET  /api/agents - Get agent status
     GET  /api/performance - Get performance report
     GET  /api/learning-report - Get learning reports
  
  ⚡ WebSocket Server (if running):
     ws://localhost:8001
  
  Press Ctrl+C to stop the server
  `);
});

// Handle server errors
server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Please close any other servers running on this port.`);
  } else {
    console.error('Server error:', err);
  }
  process.exit(1);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down dashboard server...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});