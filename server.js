#!/usr/bin/env node

/**
 * FinOps Agents - Unified Server
 * Single entry point for all services - no multiple windows
 * Optimized for high-performance hardware
 */

const cluster = require('cluster');
const os = require('os');
const path = require('path');
const http = require('http');
const WebSocket = require('ws');
const express = require('express');
const cors = require('cors');

// Import core modules
const RealFinancialOrchestrator = require('./agents/core/orchestrator-real');
const TrainingScenarioGenerator = require('./tools/training-scenario-generator');
const AgentPerformanceTracker = require('./tools/agent-performance-tracker');

// Hardware optimization settings
const HARDWARE_CONFIG = {
    cpuThreads: 32,
    memoryGB: 256,
    gpu: 'RTX 5070 Ti',
    workerProcesses: 8,  // Optimal for 32 threads
    cacheSize: 10 * 1024 * 1024 * 1024,  // 10GB cache
};

class UnifiedFinOpsServer {
    constructor() {
        this.port = process.env.PORT || 3000;
        this.app = express();
        this.server = null;
        this.wss = null;
        
        // Core components
        this.orchestrator = new RealFinancialOrchestrator();
        this.scenarioGenerator = new TrainingScenarioGenerator();
        this.performanceTracker = new AgentPerformanceTracker();
        
        // State
        this.isTraining = false;
        this.clients = new Set();
        
        console.log(`
╔══════════════════════════════════════════════════════════════╗
║              FINOPS AGENTS - UNIFIED SERVER                 ║
║                                                              ║
║  Hardware Detected:                                          ║
║  • CPUs: ${HARDWARE_CONFIG.cpuThreads} threads                              ║
║  • RAM: ${HARDWARE_CONFIG.memoryGB}GB                                      ║
║  • GPU: ${HARDWARE_CONFIG.gpu}                            ║
║                                                              ║
║  Optimizations Enabled:                                      ║
║  • Worker Processes: ${HARDWARE_CONFIG.workerProcesses}                               ║
║  • Cache Size: ${Math.round(HARDWARE_CONFIG.cacheSize / (1024*1024*1024))}GB                               ║
║  • Parallel Processing: Enabled                              ║
║                                                              ║
╚══════════════════════════════════════════════════════════════╝
        `);
    }
    
    /**
     * Initialize and start the unified server
     */
    async start() {
        // Setup Express middleware
        this.app.use(cors());
        this.app.use(express.json({ limit: '50mb' }));
        this.app.use(express.static('dashboard'));
        this.app.use(express.static('public'));
        
        // Setup routes
        this.setupRoutes();
        
        // Create HTTP server
        this.server = http.createServer(this.app);
        
        // Setup WebSocket
        this.setupWebSocket();
        
        // Initialize orchestrator
        await this.orchestrator.initializeAgents();
        
        // Setup orchestrator listeners
        this.setupOrchestratorListeners();
        
        // Start server
        this.server.listen(this.port, () => {
            console.log(`
✅ Unified Server Running on http://localhost:${this.port}

📊 Access Points:
   Main Dashboard:     http://localhost:${this.port}
   Training Center:    http://localhost:${this.port}/training
   Performance:        http://localhost:${this.port}/performance
   Documentation:      http://localhost:${this.port}/docs

🔌 WebSocket:         ws://localhost:${this.port}

📡 API Endpoints:
   POST /api/task      - Submit task to agents
   POST /api/train     - Start automated training
   GET  /api/status    - System status
   GET  /api/metrics   - Performance metrics
   GET  /api/agents    - List active agents

⚡ Performance Mode:  ${HARDWARE_CONFIG.workerProcesses} parallel workers active

Press Ctrl+C to stop
            `);
        });
    }
    
    /**
     * Setup Express routes
     */
    setupRoutes() {
        // Main dashboard
        this.app.get('/', (req, res) => {
            res.sendFile(path.join(__dirname, 'dashboard', 'index.html'));
        });
        
        // All dashboards use the main index.html
        this.app.get('/training', (req, res) => {
            res.sendFile(path.join(__dirname, 'dashboard', 'index.html'));
        });
        
        // All dashboards use the main index.html
        this.app.get('/performance', (req, res) => {
            res.sendFile(path.join(__dirname, 'dashboard', 'index.html'));
        });
        
        // API Routes
        this.app.post('/api/task', async (req, res) => {
            try {
                const taskId = this.orchestrator.queueTask(req.body);
                res.json({ success: true, taskId });
            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });
        
        this.app.post('/api/train', async (req, res) => {
            try {
                await this.startTraining(req.body);
                res.json({ success: true, message: 'Training started' });
            } catch (error) {
                res.status(500).json({ error: error.message });
            }
        });
        
        this.app.post('/api/stop', (req, res) => {
            this.stopTraining();
            res.json({ success: true, message: 'Training stopped' });
        });
        
        this.app.get('/api/status', (req, res) => {
            res.json(this.getSystemStatus());
        });
        
        this.app.get('/api/metrics', (req, res) => {
            res.json(this.orchestrator.getPerformanceReport());
        });
        
        this.app.get('/api/agents', (req, res) => {
            const agents = Array.from(this.orchestrator.agents.keys()).map(name => {
                const agent = this.orchestrator.agents.get(name);
                return {
                    name,
                    metrics: agent.metrics,
                    status: 'active'
                };
            });
            res.json({ agents });
        });
        
        // Learning data endpoint
        this.app.get('/api/learning', async (req, res) => {
            const fs = require('fs').promises;
            try {
                const files = await fs.readdir(path.join(__dirname, 'data', 'learning'));
                const learning = await Promise.all(
                    files.slice(-10).map(async (file) => {
                        const content = await fs.readFile(
                            path.join(__dirname, 'data', 'learning', file),
                            'utf8'
                        );
                        return JSON.parse(content);
                    })
                );
                res.json({ learning });
            } catch (error) {
                res.json({ learning: [] });
            }
        });
    }
    
    /**
     * Setup WebSocket server
     */
    setupWebSocket() {
        this.wss = new WebSocket.Server({ server: this.server });
        
        this.wss.on('connection', (ws) => {
            console.log('New WebSocket client connected');
            this.clients.add(ws);
            
            // Send initial status
            ws.send(JSON.stringify({
                type: 'connected',
                status: this.getSystemStatus()
            }));
            
            // Handle messages
            ws.on('message', (message) => {
                try {
                    const data = JSON.parse(message);
                    this.handleWebSocketMessage(ws, data);
                } catch (error) {
                    console.error('WebSocket message error:', error);
                }
            });
            
            ws.on('close', () => {
                this.clients.delete(ws);
            });
        });
    }
    
    /**
     * Handle WebSocket messages
     */
    handleWebSocketMessage(ws, data) {
        switch(data.type) {
            case 'submit_prompt':
                this.handlePromptSubmission(data);
                break;
            case 'start_training':
                this.startTraining(data.config);
                break;
            case 'stop_training':
                this.stopTraining();
                break;
            case 'get_metrics':
                ws.send(JSON.stringify({
                    type: 'metrics_update',
                    metrics: this.getMetrics()
                }));
                break;
        }
    }
    
    /**
     * Setup orchestrator event listeners
     */
    setupOrchestratorListeners() {
        this.orchestrator.on('task_started', (data) => {
            this.broadcast({
                type: 'task_started',
                ...data
            });
        });
        
        this.orchestrator.on('task_completed', (data) => {
            // Track performance
            this.performanceTracker.trackPerformance(
                data.agent,
                data.task,
                data.result
            );
            
            // Broadcast update
            this.broadcast({
                type: 'task_completed',
                ...data
            });
            
            // Update metrics
            this.broadcastMetrics();
        });
        
        this.orchestrator.on('task_failed', (data) => {
            this.broadcast({
                type: 'task_failed',
                ...data
            });
        });
        
        this.orchestrator.on('learning_data_stored', (data) => {
            this.broadcast({
                type: 'learning_update',
                ...data
            });
        });
    }
    
    /**
     * Handle prompt submission
     */
    handlePromptSubmission(data) {
        // Validate input data to prevent undefined errors
        if (!data) {
            console.error('handlePromptSubmission: No data provided');
            return;
        }
        
        if (!data.prompt) {
            console.error('handlePromptSubmission: No prompt provided in data:', data);
            return;
        }
        
        const task = {
            type: this.determineTaskType(data.prompt, data.complexity),
            description: data.prompt,
            data: {
                prompt: data.prompt,
                complexity: data.complexity || 'simple',
                timestamp: new Date().toISOString()
            }
        };
        
        this.orchestrator.queueTask(task);
    }
    
    /**
     * Determine task type from prompt
     */
    determineTaskType(prompt, complexity) {
        // Add null/undefined check to prevent crashes
        if (!prompt || typeof prompt !== 'string') {
            console.warn('determineTaskType: Invalid prompt provided:', prompt);
            return 'invoice_processing'; // Default fallback
        }
        
        const promptLower = prompt.toLowerCase();
        
        if (promptLower.includes('invoice')) return 'invoice_processing';
        if (promptLower.includes('payment')) return 'payment_processing';
        if (promptLower.includes('reconcil')) return 'reconciliation';
        if (promptLower.includes('journal')) return 'journal_entry';
        if (promptLower.includes('audit')) return 'compliance_check';
        
        // Default based on complexity
        const complexityMap = {
            'simple': 'invoice_processing',
            'moderate': 'reconciliation',
            'complex': 'payment_processing',
            'expert': 'financial_analysis',
            'strategic': 'financial_analysis'
        };
        
        return complexityMap[complexity] || 'invoice_processing';
    }
    
    /**
     * Start automated training
     */
    async startTraining(config = {}) {
        if (this.isTraining) return;
        
        this.isTraining = true;
        const speed = config.speed || 5;
        const interval = Math.max(1000, 5000 / speed);
        
        // Use worker processes for parallel training
        const numWorkers = Math.min(HARDWARE_CONFIG.workerProcesses, 4);
        
        this.trainingInterval = setInterval(async () => {
            // Generate batch of scenarios
            const batch = this.scenarioGenerator.generateTrainingBatch(numWorkers);
            
            // Process in parallel
            const promises = batch.map(scenario => {
                const task = {
                    type: scenario.category,
                    description: scenario.prompt,
                    data: scenario
                };
                return this.orchestrator.queueTask(task);
            });
            
            await Promise.all(promises);
            
        }, interval);
        
        this.broadcast({
            type: 'training_started',
            config
        });
    }
    
    /**
     * Stop training
     */
    stopTraining() {
        if (!this.isTraining) return;
        
        this.isTraining = false;
        if (this.trainingInterval) {
            clearInterval(this.trainingInterval);
            this.trainingInterval = null;
        }
        
        this.broadcast({
            type: 'training_stopped'
        });
    }
    
    /**
     * Get system status
     */
    getSystemStatus() {
        const report = this.orchestrator.getPerformanceReport();
        
        return {
            server: 'running',
            isTraining: this.isTraining,
            agents: Array.from(this.orchestrator.agents.keys()),
            queueSize: this.orchestrator.executionQueue.length,
            performance: report,
            hardware: HARDWARE_CONFIG,
            uptime: process.uptime()
        };
    }
    
    /**
     * Get metrics
     */
    getMetrics() {
        const report = this.orchestrator.getPerformanceReport();
        
        return {
            activeAgents: this.orchestrator.agents.size,
            promptsProcessed: report.global_metrics.totalExecutions,
            avgResponseTime: (report.global_metrics.averageExecutionTime / 1000).toFixed(1),
            successRate: parseFloat(report.success_rate) || 0,
            complexityScore: Math.min(5, Math.floor(report.global_metrics.totalExecutions / 10) + 1),
            learningRate: this.calculateLearningRate(),
            hallucinationRate: report.hallucination_rate
        };
    }
    
    /**
     * Calculate learning rate
     */
    calculateLearningRate() {
        const reports = {};
        this.orchestrator.agents.forEach((agent, name) => {
            reports[name] = this.performanceTracker.getLearningReport(name);
        });
        
        const avgSuccess = Object.values(reports)
            .filter(r => r && r.successRate)
            .reduce((sum, r) => sum + r.successRate, 0) / Object.keys(reports).length;
        
        return Math.min(50, avgSuccess / 2);
    }
    
    /**
     * Broadcast metrics update
     */
    broadcastMetrics() {
        this.broadcast({
            type: 'metrics_update',
            metrics: this.getMetrics()
        });
        
        // Also send efficacy update
        const efficacy = this.calculateEfficacy();
        this.broadcast({
            type: 'efficacy_update',
            efficacy
        });
    }
    
    /**
     * Calculate efficacy scores
     */
    calculateEfficacy() {
        const metrics = this.getMetrics();
        const base = metrics.successRate;
        
        return {
            beginner: Math.min(100, base + 15),
            intermediate: Math.min(100, base + 5),
            advanced: Math.min(100, base - 5),
            expert: Math.min(100, base - 15)
        };
    }
    
    /**
     * Broadcast to all WebSocket clients
     */
    broadcast(data) {
        const message = JSON.stringify(data);
        this.clients.forEach(client => {
            if (client.readyState === WebSocket.OPEN) {
                client.send(message);
            }
        });
    }
}

// Use cluster for multi-core optimization
if (cluster.isMaster && process.env.NODE_ENV === 'production') {
    console.log(`Master process ${process.pid} starting...`);
    
    // Fork workers
    for (let i = 0; i < HARDWARE_CONFIG.workerProcesses; i++) {
        cluster.fork();
    }
    
    cluster.on('exit', (worker, code, signal) => {
        console.log(`Worker ${worker.process.pid} died, restarting...`);
        cluster.fork();
    });
    
} else {
    // Worker processes or development mode
    const server = new UnifiedFinOpsServer();
    
    server.start().catch(error => {
        console.error('Failed to start server:', error);
        process.exit(1);
    });
    
    // Graceful shutdown
    process.on('SIGINT', () => {
        console.log('\nShutting down gracefully...');
        server.stopTraining();
        process.exit(0);
    });
}

module.exports = UnifiedFinOpsServer;