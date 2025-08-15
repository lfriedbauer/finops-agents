/**
 * Financial Agent System Simulation
 * Tests agent interactions and workflows
 */

const FinancialOrchestrator = require('../agents/core/orchestrator');
const MessageProtocol = require('../utils/message-protocol');

class FinancialSimulation {
  constructor() {
    this.orchestrator = new FinancialOrchestrator(require('../config/agents.json'));
    this.simulationLog = [];
  }

  /**
   * Run complete simulation
   */
  async run() {
    console.log('Starting Financial Agent System Simulation...\n');
    
    await this.orchestrator.initialize();
    
    // Run various scenarios
    await this.simulateMonthEndClose();
    await this.simulateInvoiceProcessing();
    await this.simulateCollectionProcess();
    await this.simulateCashForecasting();
    await this.simulateAuditRequest();
    await this.simulateFraudDetection();
    
    // Display results
    this.displayResults();
    
    await this.orchestrator.shutdown();
  }

  /**
   * Simulate month-end close process
   */
  async simulateMonthEndClose() {
    console.log('\n--- Simulating Month-End Close ---');
    
    const message = MessageProtocol.createRequest(
      'CFO-Agent',
      'Financial-Controller',
      'month_end_close',
      {
        period: '2024-01',
        closeDate: '2024-02-05',
        entities: ['US-Corp', 'UK-Sub', 'JP-Sub']
      },
      { priority: 'high' }
    );

    await this.sendMessage(message);
    
    // Simulate sub-tasks
    const subTasks = [
      { agent: 'AP-Processor', task: 'finalize_payables' },
      { agent: 'AR-Processor', task: 'finalize_receivables' },
      { agent: 'Payroll-Processor', task: 'post_accruals' },
      { agent: 'Tax-Compliance-Specialist', task: 'calculate_provisions' }
    ];

    for (const subTask of subTasks) {
      await this.simulateSubTask('Financial-Controller', subTask.agent, subTask.task);
    }

    console.log('✓ Month-end close simulation complete');
  }

  /**
   * Simulate invoice processing workflow
   */
  async simulateInvoiceProcessing() {
    console.log('\n--- Simulating Invoice Processing ---');
    
    const invoices = [
      {
        vendor: 'Acme Corp',
        amount: 15000,
        po_number: 'PO-2024-001',
        invoice_number: 'INV-123456',
        due_date: '2024-02-15'
      },
      {
        vendor: 'TechSupplies Inc',
        amount: 3500,
        po_number: 'PO-2024-002',
        invoice_number: 'TS-789012',
        due_date: '2024-02-20'
      },
      {
        vendor: 'CloudServices Ltd',
        amount: 125000,
        po_number: 'PO-2024-003',
        invoice_number: 'CS-345678',
        due_date: '2024-02-10'
      }
    ];

    for (const invoice of invoices) {
      const message = MessageProtocol.createRequest(
        'Financial-Controller',
        'AP-Processor',
        'process_invoice',
        invoice,
        { priority: invoice.amount > 100000 ? 'high' : 'medium' }
      );

      await this.sendMessage(message);
      
      // Simulate approval workflow for large amounts
      if (invoice.amount > 100000) {
        await this.simulateApprovalWorkflow(invoice);
      }
    }

    console.log('✓ Invoice processing simulation complete');
  }

  /**
   * Simulate collection process
   */
  async simulateCollectionProcess() {
    console.log('\n--- Simulating Collection Process ---');
    
    const overdueAccounts = [
      {
        customer: 'BigCorp Inc',
        amount: 250000,
        days_overdue: 45,
        risk_level: 'medium'
      },
      {
        customer: 'SmallBiz LLC',
        amount: 5000,
        days_overdue: 90,
        risk_level: 'high'
      },
      {
        customer: 'MegaStore',
        amount: 75000,
        days_overdue: 15,
        risk_level: 'low'
      }
    ];

    for (const account of overdueAccounts) {
      const message = MessageProtocol.createRequest(
        'Financial-Controller',
        'AR-Processor',
        'initiate_collection',
        account,
        { priority: account.risk_level === 'high' ? 'high' : 'medium' }
      );

      await this.sendMessage(message);
      
      // Simulate escalation for high-risk accounts
      if (account.risk_level === 'high') {
        await this.simulateEscalation('AR-Processor', 'CFO-Agent', 
          `High risk collection: ${account.customer} - $${account.amount}`);
      }
    }

    console.log('✓ Collection process simulation complete');
  }

  /**
   * Simulate cash forecasting
   */
  async simulateCashForecasting() {
    console.log('\n--- Simulating Cash Forecasting ---');
    
    const message = MessageProtocol.createRequest(
      'CFO-Agent',
      'Treasury-Manager',
      'generate_cash_forecast',
      {
        horizon: '13-week',
        scenarios: ['base', 'optimistic', 'pessimistic'],
        include_sensitivities: true
      },
      { priority: 'medium' }
    );

    await this.sendMessage(message);
    
    // Simulate data gathering from other agents
    const dataRequests = [
      { agent: 'AR-Processor', data: 'collection_forecast' },
      { agent: 'AP-Processor', data: 'payment_schedule' },
      { agent: 'FPA-Director', data: 'revenue_forecast' }
    ];

    for (const request of dataRequests) {
      await this.simulateDataRequest('Treasury-Manager', request.agent, request.data);
    }

    console.log('✓ Cash forecasting simulation complete');
  }

  /**
   * Simulate audit request
   */
  async simulateAuditRequest() {
    console.log('\n--- Simulating Audit Request ---');
    
    const message = MessageProtocol.createRequest(
      'External-Auditor',
      'Audit-Manager',
      'provide_documentation',
      {
        audit_period: 'Q4-2023',
        areas: ['revenue_recognition', 'inventory_valuation', 'related_party'],
        deadline: '2024-02-15'
      },
      { priority: 'high' }
    );

    await this.sendMessage(message);
    
    // Simulate document gathering
    await this.simulateSubTask('Audit-Manager', 'Financial-Controller', 'gather_gl_details');
    await this.simulateSubTask('Audit-Manager', 'AR-Processor', 'provide_aging_report');
    await this.simulateSubTask('Audit-Manager', 'AP-Processor', 'provide_vendor_confirmations');

    console.log('✓ Audit request simulation complete');
  }

  /**
   * Simulate fraud detection scenario
   */
  async simulateFraudDetection() {
    console.log('\n--- Simulating Fraud Detection ---');
    
    const alert = MessageProtocol.createAlert(
      'AP-Processor',
      'CFO-Agent',
      'critical',
      'Potential fraud detected',
      {
        type: 'duplicate_payment',
        vendor: 'Suspicious Vendor LLC',
        amount: 50000,
        invoice_numbers: ['INV-999', 'INV-1000'],
        similarity_score: 98,
        action_taken: 'Payment blocked pending investigation'
      },
      { priority: 'critical' }
    );

    await this.sendMessage(alert);
    
    // Simulate investigation workflow
    await this.simulateSubTask('CFO-Agent', 'Audit-Manager', 'investigate_fraud');
    await this.simulateSubTask('CFO-Agent', 'Risk-Assessor', 'assess_exposure');
    
    // Simulate notification to multiple stakeholders
    const stakeholders = ['Financial-Controller', 'Audit-Manager', 'Risk-Assessor'];
    for (const stakeholder of stakeholders) {
      await this.simulateNotification('CFO-Agent', stakeholder, 'fraud_investigation_initiated');
    }

    console.log('✓ Fraud detection simulation complete');
  }

  /**
   * Simulate approval workflow
   */
  async simulateApprovalWorkflow(item) {
    const approvalMessage = MessageProtocol.createRequest(
      'AP-Processor',
      'CFO-Agent',
      'approval_required',
      {
        type: 'invoice_payment',
        item: item,
        reason: 'Amount exceeds automatic approval threshold'
      },
      { priority: 'high' }
    );

    await this.sendMessage(approvalMessage);
    
    // Simulate approval response
    const responseMessage = MessageProtocol.createResponse(
      'CFO-Agent',
      'AP-Processor',
      approvalMessage.id,
      {
        approved: true,
        approver: 'CFO-Agent',
        comments: 'Approved - within budget allocation'
      }
    );

    await this.sendMessage(responseMessage);
  }

  /**
   * Simulate sub-task assignment
   */
  async simulateSubTask(from, to, task) {
    const message = MessageProtocol.createRequest(
      from,
      to,
      task,
      { initiated_by: from, purpose: 'simulation' },
      { priority: 'medium' }
    );

    await this.sendMessage(message);
  }

  /**
   * Simulate data request
   */
  async simulateDataRequest(from, to, dataType) {
    const message = MessageProtocol.createQuery(
      from,
      to,
      dataType,
      { format: 'json', period: 'current' }
    );

    await this.sendMessage(message);
  }

  /**
   * Simulate escalation
   */
  async simulateEscalation(from, to, issue) {
    const message = MessageProtocol.createAlert(
      from,
      to,
      'high',
      'Escalation Required',
      { issue: issue, requires_action: true }
    );

    await this.sendMessage(message);
  }

  /**
   * Simulate notification
   */
  async simulateNotification(from, to, event) {
    const message = MessageProtocol.createNotification(
      from,
      to,
      event,
      { timestamp: new Date().toISOString() }
    );

    await this.sendMessage(message);
  }

  /**
   * Send message and log
   */
  async sendMessage(message) {
    this.simulationLog.push({
      timestamp: new Date().toISOString(),
      message: MessageProtocol.formatForLog(message)
    });

    // In real implementation, this would go through the orchestrator
    console.log(`  → ${message.from} → ${message.to}: ${message.type} (${message.priority})`);
    
    // Simulate processing delay
    await this.delay(100);
  }

  /**
   * Utility delay function
   */
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Display simulation results
   */
  displayResults() {
    console.log('\n========================================');
    console.log('SIMULATION RESULTS');
    console.log('========================================\n');
    
    console.log(`Total Messages Processed: ${this.simulationLog.length}`);
    
    // Count by type
    const typeCount = {};
    this.simulationLog.forEach(log => {
      const type = log.message.type;
      typeCount[type] = (typeCount[type] || 0) + 1;
    });
    
    console.log('\nMessage Types:');
    Object.entries(typeCount).forEach(([type, count]) => {
      console.log(`  ${type}: ${count}`);
    });
    
    // Count by priority
    const priorityCount = {};
    this.simulationLog.forEach(log => {
      const priority = log.message.priority;
      priorityCount[priority] = (priorityCount[priority] || 0) + 1;
    });
    
    console.log('\nMessage Priorities:');
    Object.entries(priorityCount).forEach(([priority, count]) => {
      console.log(`  ${priority}: ${count}`);
    });
    
    // Agent activity
    const agentActivity = {};
    this.simulationLog.forEach(log => {
      const from = log.message.from;
      const to = log.message.to;
      agentActivity[from] = (agentActivity[from] || 0) + 1;
      agentActivity[to] = (agentActivity[to] || 0) + 1;
    });
    
    console.log('\nMost Active Agents:');
    Object.entries(agentActivity)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .forEach(([agent, count]) => {
        console.log(`  ${agent}: ${count} interactions`);
      });
    
    console.log('\n========================================\n');
  }
}

// Run simulation
if (require.main === module) {
  const simulation = new FinancialSimulation();
  simulation.run().catch(console.error);
}

module.exports = FinancialSimulation;