/**
 * Message Protocol for Inter-Agent Communication
 * Defines message formats, validation, and routing logic
 */

class MessageProtocol {
  /**
   * Create a standard message
   */
  static createMessage(from, to, type, data, options = {}) {
    const message = {
      id: this.generateMessageId(),
      from: from,
      to: to,
      type: type,
      priority: options.priority || 'medium',
      timestamp: new Date().toISOString(),
      data: data,
      correlationId: options.correlationId || null,
      replyTo: options.replyTo || from,
      expiresAt: options.expiresAt || null,
      retryCount: 0,
      maxRetries: options.maxRetries || 3
    };

    // Validate message
    this.validateMessage(message);
    
    return message;
  }

  /**
   * Validate message structure
   */
  static validateMessage(message) {
    const requiredFields = ['id', 'from', 'to', 'type', 'timestamp', 'data'];
    const validTypes = ['request', 'response', 'notification', 'alert', 'command', 'query'];
    const validPriorities = ['low', 'medium', 'high', 'critical'];

    // Check required fields
    for (const field of requiredFields) {
      if (!message[field]) {
        throw new Error(`Missing required field: ${field}`);
      }
    }

    // Validate message type
    if (!validTypes.includes(message.type)) {
      throw new Error(`Invalid message type: ${message.type}`);
    }

    // Validate priority
    if (!validPriorities.includes(message.priority)) {
      throw new Error(`Invalid priority: ${message.priority}`);
    }

    return true;
  }

  /**
   * Create a request message
   */
  static createRequest(from, to, action, params, options = {}) {
    return this.createMessage(from, to, 'request', {
      action: action,
      params: params
    }, options);
  }

  /**
   * Create a response message
   */
  static createResponse(from, to, correlationId, result, options = {}) {
    return this.createMessage(from, to, 'response', {
      result: result,
      success: true
    }, { ...options, correlationId });
  }

  /**
   * Create an error response
   */
  static createErrorResponse(from, to, correlationId, error, options = {}) {
    return this.createMessage(from, to, 'response', {
      error: error.message || error,
      success: false,
      errorCode: error.code || 'UNKNOWN_ERROR'
    }, { ...options, correlationId });
  }

  /**
   * Create an alert message
   */
  static createAlert(from, to, severity, message, details = {}, options = {}) {
    const priorityMap = {
      'info': 'low',
      'warning': 'medium',
      'error': 'high',
      'critical': 'critical'
    };

    return this.createMessage(from, to, 'alert', {
      severity: severity,
      message: message,
      details: details
    }, { ...options, priority: priorityMap[severity] || 'medium' });
  }

  /**
   * Create a notification message
   */
  static createNotification(from, to, event, data = {}, options = {}) {
    return this.createMessage(from, to, 'notification', {
      event: event,
      eventData: data
    }, options);
  }

  /**
   * Create a command message
   */
  static createCommand(from, to, command, args = {}, options = {}) {
    return this.createMessage(from, to, 'command', {
      command: command,
      args: args
    }, options);
  }

  /**
   * Create a query message
   */
  static createQuery(from, to, query, filters = {}, options = {}) {
    return this.createMessage(from, to, 'query', {
      query: query,
      filters: filters
    }, options);
  }

  /**
   * Generate unique message ID
   */
  static generateMessageId() {
    return `MSG-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Parse incoming message
   */
  static parseMessage(rawMessage) {
    try {
      const message = typeof rawMessage === 'string' 
        ? JSON.parse(rawMessage) 
        : rawMessage;
      
      this.validateMessage(message);
      return message;
    } catch (error) {
      throw new Error(`Failed to parse message: ${error.message}`);
    }
  }

  /**
   * Check if message has expired
   */
  static isExpired(message) {
    if (!message.expiresAt) {
      return false;
    }
    return new Date(message.expiresAt) < new Date();
  }

  /**
   * Check if message should be retried
   */
  static shouldRetry(message) {
    return message.retryCount < message.maxRetries;
  }

  /**
   * Increment retry count
   */
  static incrementRetry(message) {
    return {
      ...message,
      retryCount: message.retryCount + 1,
      lastRetryAt: new Date().toISOString()
    };
  }

  /**
   * Create message acknowledgment
   */
  static createAck(originalMessage) {
    return {
      type: 'ack',
      correlationId: originalMessage.id,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Check if message requires acknowledgment
   */
  static requiresAck(message) {
    return message.type === 'command' || 
           message.type === 'request' ||
           (message.priority === 'critical' && message.type === 'alert');
  }

  /**
   * Format message for logging
   */
  static formatForLog(message) {
    return {
      id: message.id,
      from: message.from,
      to: message.to,
      type: message.type,
      priority: message.priority,
      timestamp: message.timestamp,
      correlationId: message.correlationId,
      dataSize: JSON.stringify(message.data).length
    };
  }

  /**
   * Create broadcast message
   */
  static createBroadcast(from, agents, type, data, options = {}) {
    return agents.map(agent => 
      this.createMessage(from, agent, type, data, options)
    );
  }

  /**
   * Message routing rules
   */
  static getRoutingRules() {
    return {
      // Financial reporting routes
      'financial_report': {
        primary: 'Financial-Controller',
        fallback: 'CFO-Agent',
        escalation: 'CFO-Agent'
      },
      // Payment processing routes
      'payment_processing': {
        primary: 'AP-Processor',
        fallback: 'Financial-Controller',
        escalation: 'Treasury-Manager'
      },
      // Collection routes
      'collection': {
        primary: 'AR-Processor',
        fallback: 'Financial-Controller',
        escalation: 'CFO-Agent'
      },
      // Tax routes
      'tax_matter': {
        primary: 'Tax-Compliance-Specialist',
        fallback: 'Financial-Controller',
        escalation: 'CFO-Agent'
      },
      // Audit routes
      'audit_request': {
        primary: 'Audit-Manager',
        fallback: 'Financial-Controller',
        escalation: 'CFO-Agent'
      },
      // Risk routes
      'risk_assessment': {
        primary: 'Risk-Assessor',
        fallback: 'CFO-Agent',
        escalation: 'CFO-Agent'
      }
    };
  }

  /**
   * Get route for message type
   */
  static getRoute(messageType, routingKey) {
    const rules = this.getRoutingRules();
    const rule = rules[routingKey];
    
    if (!rule) {
      // Default routing
      return {
        primary: 'Financial-Controller',
        fallback: 'CFO-Agent',
        escalation: 'CFO-Agent'
      };
    }
    
    return rule;
  }

  /**
   * Message priority rules
   */
  static getPriorityRules() {
    return {
      // Critical priority triggers
      critical: [
        'fraud_detected',
        'compliance_violation',
        'system_failure',
        'payment_failure',
        'audit_finding_material'
      ],
      // High priority triggers
      high: [
        'approval_required',
        'payment_due',
        'report_deadline',
        'customer_escalation',
        'budget_exceeded'
      ],
      // Medium priority triggers
      medium: [
        'routine_report',
        'invoice_processing',
        'reconciliation',
        'data_request'
      ],
      // Low priority triggers
      low: [
        'status_update',
        'informational',
        'archive_request',
        'cleanup_task'
      ]
    };
  }

  /**
   * Determine message priority based on content
   */
  static determinePriority(messageData) {
    const rules = this.getPriorityRules();
    
    // Check for keywords in message data
    const dataString = JSON.stringify(messageData).toLowerCase();
    
    for (const [priority, triggers] of Object.entries(rules)) {
      for (const trigger of triggers) {
        if (dataString.includes(trigger)) {
          return priority;
        }
      }
    }
    
    return 'medium'; // Default priority
  }
}

module.exports = MessageProtocol;