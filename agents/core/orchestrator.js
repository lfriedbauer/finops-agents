/**
 * Financial Agent Orchestrator
 * Coordinates communication and task distribution among all financial agents
 */

class FinancialOrchestrator {
  constructor(config) {
    this.config = config;
    this.agents = new Map();
    this.messageQueue = [];
    this.activeSpawns = new Map();
    this.metrics = {
      messagesProcessed: 0,
      tasksAssigned: 0,
      agentsSpawned: 0,
      averageResponseTime: 0
    };
  }

  /**
   * Initialize all core agents
   */
  async initialize() {
    console.log('Initializing Financial Agent Orchestrator...');
    
    // Load agent configurations
    const agentConfig = require('../../config/agents.json');
    
    // Initialize core agents
    await this.initializeCoreAgents(agentConfig.core_agents);
    
    // Register specialist agents (on-demand)
    this.registerSpecialistAgents(agentConfig.specialist_agents);
    
    // Start message processing loop
    this.startMessageProcessor();
    
    console.log('Orchestrator initialized successfully');
  }

  /**
   * Initialize always-active core agents
   */
  async initializeCoreAgents(coreAgentConfigs) {
    for (const [key, config] of Object.entries(coreAgentConfigs)) {
      const agent = await this.createAgent(config);
      this.agents.set(config.name, agent);
      console.log(`Initialized core agent: ${config.name}`);
    }
  }

  /**
   * Register specialist agents for on-demand spawning
   */
  registerSpecialistAgents(specialistConfigs) {
    this.specialistRegistry = specialistConfigs;
    console.log(`Registered ${Object.keys(specialistConfigs).length} specialist agents`);
  }

  /**
   * Create an agent instance
   */
  async createAgent(config) {
    return {
      name: config.name,
      type: config.type,
      status: 'active',
      config: config,
      messageHandler: this.createMessageHandler(config.name),
      metrics: {
        tasksCompleted: 0,
        errorRate: 0,
        averageProcessingTime: 0
      }
    };
  }

  /**
   * Create message handler for an agent
   */
  createMessageHandler(agentName) {
    return async (message) => {
      const startTime = Date.now();
      
      try {
        // Process message based on type
        const response = await this.processAgentMessage(agentName, message);
        
        // Update metrics
        const processingTime = Date.now() - startTime;
        this.updateAgentMetrics(agentName, processingTime, true);
        
        return response;
      } catch (error) {
        console.error(`Error processing message for ${agentName}:`, error);
        this.updateAgentMetrics(agentName, Date.now() - startTime, false);
        throw error;
      }
    };
  }

  /**
   * Process message for specific agent
   */
  async processAgentMessage(agentName, message) {
    console.log(`Processing message for ${agentName}:`, message.type);
    
    switch (message.type) {
      case 'request':
        return await this.handleRequest(agentName, message);
      case 'response':
        return await this.handleResponse(agentName, message);
      case 'notification':
        return await this.handleNotification(agentName, message);
      case 'alert':
        return await this.handleAlert(agentName, message);
      default:
        throw new Error(`Unknown message type: ${message.type}`);
    }
  }

  /**
   * Handle notification messages
   */
  async handleNotification(agentName, message) {
    console.log(`Notification from ${agentName}: ${message.message}`);
    
    // Log notification for audit trail
    if (this.metrics) {
      this.metrics.notificationsReceived = (this.metrics.notificationsReceived || 0) + 1;
    }
    
    // Broadcast critical notifications to all agents if needed
    if (message.priority === 'critical') {
      this.broadcastMessage({
        type: 'alert',
        from: agentName,
        message: message.message,
        data: message.data,
        timestamp: new Date().toISOString()
      });
    }
    
    return { success: true, acknowledged: true };
  }

  /**
   * Handle alert messages
   */
  async handleAlert(agentName, message) {
    console.warn(`Alert from ${agentName}: ${message.message}`);
    
    // Track alerts
    if (this.metrics) {
      this.metrics.alertsReceived = (this.metrics.alertsReceived || 0) + 1;
    }
    
    // Take action based on alert type
    if (message.data && message.data.action_required) {
      await this.handleAlertAction(agentName, message.data);
    }
    
    return { success: true, alert_acknowledged: true };
  }

  /**
   * Handle response messages
   */
  async handleResponse(agentName, message) {
    // Process response from agent
    if (message.correlationId) {
      // Handle correlated response
      console.log(`Response from ${agentName} for task ${message.correlationId}`);
    }
    
    return { success: true, response_processed: true };
  }

  /**
   * Handle alert actions
   */
  async handleAlertAction(agentName, data) {
    // Implement alert-specific actions
    if (data.type === 'compliance_violation') {
      // Notify compliance officer
      this.queueMessage({
        to: 'Tax-Compliance-Specialist',
        from: 'orchestrator',
        type: 'request',
        priority: 'high',
        task: 'compliance_review',
        data: data
      });
    }
  }

  /**
   * Handle request messages
   */
  async handleRequest(agentName, message) {
    const { task, priority, data } = message;
    
    // Determine target agent for task
    const targetAgent = this.routeTask(task, data);
    
    // Create task assignment
    const assignment = {
      id: this.generateTaskId(),
      from: agentName,
      to: targetAgent,
      task: task,
      priority: priority || 'medium',
      data: data,
      timestamp: new Date().toISOString(),
      status: 'assigned'
    };
    
    // Queue task for target agent
    this.queueMessage(assignment);
    
    return {
      success: true,
      taskId: assignment.id,
      assignedTo: targetAgent
    };
  }

  /**
   * Route task to appropriate agent
   */
  routeTask(task, data) {
    // Task routing logic based on task type
    const taskRouting = {
      'invoice_processing': 'AP-Processor',
      'payment_collection': 'AR-Processor',
      'financial_report': 'Financial-Controller',
      'cash_forecast': 'Treasury-Manager',
      'budget_analysis': 'FPA-Director',
      'tax_calculation': 'Tax-Compliance-Specialist',
      'audit_request': 'Audit-Manager',
      'payroll_processing': 'Payroll-Processor',
      'expense_approval': 'Expense-Analyst',
      'risk_assessment': 'Risk-Assessor'
    };
    
    return taskRouting[task] || 'Financial-Controller';
  }

  /**
   * Queue message for processing
   */
  queueMessage(message) {
    // Priority queue implementation
    const priority = this.getPriorityValue(message.priority);
    
    this.messageQueue.push({
      ...message,
      priorityValue: priority
    });
    
    // Sort by priority
    this.messageQueue.sort((a, b) => b.priorityValue - a.priorityValue);
    
    this.metrics.messagesProcessed++;
  }

  /**
   * Get numeric priority value
   */
  getPriorityValue(priority) {
    const priorityMap = {
      'critical': 4,
      'high': 3,
      'medium': 2,
      'low': 1
    };
    return priorityMap[priority] || 2;
  }

  /**
   * Start message processing loop
   */
  startMessageProcessor() {
    setInterval(async () => {
      if (this.messageQueue.length > 0) {
        const message = this.messageQueue.shift();
        await this.deliverMessage(message);
      }
    }, 100); // Process every 100ms
  }

  /**
   * Deliver message to target agent
   */
  async deliverMessage(message) {
    const targetAgent = this.agents.get(message.to);
    
    if (!targetAgent) {
      // Check if specialist agent needs to be spawned
      if (await this.shouldSpawnSpecialist(message.to)) {
        await this.spawnSpecialistAgent(message.to);
        // Retry delivery after spawn
        this.queueMessage(message);
        return;
      }
      
      console.error(`Agent not found: ${message.to}`);
      return;
    }
    
    try {
      const response = await targetAgent.messageHandler(message);
      
      // Send response back to originator if needed
      if (message.from && response) {
        this.queueMessage({
          from: message.to,
          to: message.from,
          type: 'response',
          correlationId: message.id,
          data: response,
          timestamp: new Date().toISOString()
        });
      }
    } catch (error) {
      console.error(`Error delivering message to ${message.to}:`, error);
      this.handleDeliveryError(message, error);
    }
  }

  /**
   * Check if specialist agent should be spawned
   */
  async shouldSpawnSpecialist(agentName) {
    // Check if agent is in specialist registry
    const specialistConfig = Object.values(this.specialistRegistry)
      .find(config => config.name === agentName);
    
    if (!specialistConfig) {
      return false;
    }
    
    // Check activation triggers
    // This would normally check against current conditions
    return true;
  }

  /**
   * Spawn a specialist agent
   */
  async spawnSpecialistAgent(agentName) {
    const specialistConfig = Object.values(this.specialistRegistry)
      .find(config => config.name === agentName);
    
    if (!specialistConfig) {
      throw new Error(`Specialist configuration not found: ${agentName}`);
    }
    
    console.log(`Spawning specialist agent: ${agentName}`);
    
    const agent = await this.createAgent(specialistConfig);
    this.agents.set(agentName, agent);
    this.activeSpawns.set(agentName, {
      spawnTime: new Date().toISOString(),
      parent: specialistConfig.parent,
      purpose: 'on-demand'
    });
    
    this.metrics.agentsSpawned++;
    
    return agent;
  }

  /**
   * Update agent metrics
   */
  updateAgentMetrics(agentName, processingTime, success) {
    const agent = this.agents.get(agentName);
    if (!agent) return;
    
    if (success) {
      agent.metrics.tasksCompleted++;
    } else {
      agent.metrics.errorRate = 
        (agent.metrics.errorRate * agent.metrics.tasksCompleted + 1) / 
        (agent.metrics.tasksCompleted + 1);
    }
    
    agent.metrics.averageProcessingTime = 
      (agent.metrics.averageProcessingTime * agent.metrics.tasksCompleted + processingTime) /
      (agent.metrics.tasksCompleted + 1);
  }

  /**
   * Handle delivery errors
   */
  handleDeliveryError(message, error) {
    // Log error
    console.error('Message delivery failed:', {
      message: message,
      error: error.message
    });
    
    // Notify CFO agent of critical errors
    if (message.priority === 'critical') {
      this.queueMessage({
        from: 'Orchestrator',
        to: 'CFO-Agent',
        type: 'alert',
        priority: 'critical',
        data: {
          originalMessage: message,
          error: error.message,
          timestamp: new Date().toISOString()
        }
      });
    }
  }

  /**
   * Handle alert messages
   */
  async handleAlert(agentName, message) {
    console.log(`ALERT from ${agentName}:`, message);
    
    // Critical alerts go directly to CFO
    if (message.priority === 'critical') {
      this.queueMessage({
        from: agentName,
        to: 'CFO-Agent',
        type: 'alert',
        priority: 'critical',
        data: message.data
      });
    }
    
    // Log alert for audit trail
    this.logAlert(agentName, message);
    
    return { acknowledged: true };
  }

  /**
   * Log alert for audit trail
   */
  logAlert(agentName, message) {
    const alertLog = {
      timestamp: new Date().toISOString(),
      agent: agentName,
      priority: message.priority,
      message: message.data,
      status: 'logged'
    };
    
    // In production, this would write to a database
    console.log('Alert logged:', alertLog);
  }

  /**
   * Generate unique task ID
   */
  generateTaskId() {
    return `TASK-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Get orchestrator status
   */
  getStatus() {
    return {
      activeAgents: Array.from(this.agents.keys()),
      queueDepth: this.messageQueue.length,
      metrics: this.metrics,
      activeSpawns: Array.from(this.activeSpawns.entries())
    };
  }

  /**
   * Shutdown orchestrator
   */
  async shutdown() {
    console.log('Shutting down orchestrator...');
    
    // Stop message processor
    clearInterval(this.messageProcessorInterval);
    
    // Notify all agents of shutdown
    for (const [agentName, agent] of this.agents) {
      await agent.messageHandler({
        type: 'notification',
        data: { event: 'shutdown' }
      });
    }
    
    console.log('Orchestrator shutdown complete');
  }
}

module.exports = FinancialOrchestrator;