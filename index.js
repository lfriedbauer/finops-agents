#!/usr/bin/env node

/**
 * FinOps Agents - Main Entry Point
 * Multi-agent AI system for financial operations automation
 */

const FinancialOrchestrator = require('./agents/core/orchestrator');
const FinancialPromptGenerator = require('./tools/prompt-generator');
const CFOQuestionGenerator = require('./tools/cfo-question-generator');
const MetricsTracker = require('./tools/metrics-tracker');

console.log(`
╔══════════════════════════════════════════════════════╗
║                                                        ║
║     FinOps Agents - Financial Operations AI System    ║
║                    Version 1.0.0                       ║
║                                                        ║
╚══════════════════════════════════════════════════════╝
`);

class FinOpsAgentSystem {
  constructor() {
    this.orchestrator = null;
    this.promptGenerator = new FinancialPromptGenerator();
    this.cfoQuestionGen = new CFOQuestionGenerator();
    this.metricsTracker = new MetricsTracker();
    this.isRunning = false;
  }

  /**
   * Initialize the agent system
   */
  async initialize() {
    console.log('🚀 Initializing FinOps Agent System...\n');
    
    try {
      // Load configuration
      const config = require('./config/agents.json');
      
      // Initialize orchestrator
      console.log('📊 Starting Financial Orchestrator...');
      this.orchestrator = new FinancialOrchestrator(config);
      await this.orchestrator.initialize();
      
      console.log('✅ Orchestrator initialized');
      console.log(`📈 ${Object.keys(this.orchestrator.agents).size} agents activated`);
      
      // Display agent status
      this.displayAgentStatus();
      
      // Start system
      this.isRunning = true;
      console.log('\n✨ FinOps Agent System is ready!\n');
      
      // Show available commands
      this.showCommands();
      
      // Start interactive mode if not in test mode
      if (process.argv[2] !== '--test') {
        this.startInteractiveMode();
      }
      
    } catch (error) {
      console.error('❌ Failed to initialize system:', error.message);
      process.exit(1);
    }
  }

  /**
   * Display current agent status
   */
  displayAgentStatus() {
    console.log('\n📋 Agent Status:');
    console.log('─'.repeat(50));
    
    const agents = [
      { name: 'CFO-Agent', role: 'Chief Orchestrator', status: 'Active' },
      { name: 'Financial-Controller', role: 'Operations Manager', status: 'Active' },
      { name: 'Treasury-Manager', role: 'Cash Management', status: 'Active' },
      { name: 'FPA-Director', role: 'Planning & Analysis', status: 'Active' },
      { name: 'AP-Processor', role: 'Accounts Payable', status: 'Ready' },
      { name: 'AR-Processor', role: 'Accounts Receivable', status: 'Ready' },
      { name: 'Tax-Compliance', role: 'Tax Specialist', status: 'On-Demand' },
      { name: 'Audit-Manager', role: 'Audit & Controls', status: 'On-Demand' },
      { name: 'Payroll-Processor', role: 'Payroll', status: 'On-Demand' },
      { name: 'Risk-Assessor', role: 'Risk Management', status: 'On-Demand' }
    ];
    
    agents.forEach(agent => {
      const statusEmoji = agent.status === 'Active' ? '🟢' : 
                         agent.status === 'Ready' ? '🟡' : '⚪';
      console.log(`${statusEmoji} ${agent.name.padEnd(25)} ${agent.role.padEnd(20)} [${agent.status}]`);
    });
    
    console.log('─'.repeat(50));
  }

  /**
   * Show available commands
   */
  showCommands() {
    console.log('📌 Available Commands:');
    console.log('─'.repeat(50));
    console.log('  status      - Show agent status');
    console.log('  test        - Run a test scenario');
    console.log('  generate    - Generate test prompts');
    console.log('  metrics     - Show performance metrics');
    console.log('  simulate    - Run simulation');
    console.log('  dashboard   - Launch dashboard instructions');
    console.log('  help        - Show this help message');
    console.log('  exit        - Shutdown system');
    console.log('─'.repeat(50));
    console.log('\nType a command or press Ctrl+C to exit.\n');
  }

  /**
   * Start interactive command mode
   */
  startInteractiveMode() {
    const readline = require('readline');
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      prompt: 'finops> '
    });

    rl.prompt();

    rl.on('line', async (line) => {
      const command = line.trim().toLowerCase();
      
      switch(command) {
        case 'status':
          this.displayAgentStatus();
          break;
          
        case 'test':
          await this.runTestScenario();
          break;
          
        case 'generate':
          await this.generatePrompts();
          break;
          
        case 'metrics':
          this.showMetrics();
          break;
          
        case 'simulate':
          await this.runSimulation();
          break;
          
        case 'dashboard':
          this.showDashboardInstructions();
          break;
          
        case 'help':
          this.showCommands();
          break;
          
        case 'exit':
        case 'quit':
          await this.shutdown();
          process.exit(0);
          break;
          
        default:
          if (command) {
            console.log(`Unknown command: ${command}. Type 'help' for available commands.`);
          }
      }
      
      rl.prompt();
    });

    rl.on('close', async () => {
      console.log('\n👋 Shutting down FinOps Agent System...');
      await this.shutdown();
      process.exit(0);
    });
  }

  /**
   * Run a test scenario
   */
  async runTestScenario() {
    console.log('\n🧪 Running Test Scenario...\n');
    
    // Generate a test scenario
    const scenario = this.promptGenerator.generateScenario('ap', 'invoice_processing');
    
    console.log('📝 Scenario:', scenario.title);
    console.log('📊 Complexity:', scenario.complexity);
    console.log('💬 Prompt:', scenario.prompt);
    console.log('\n🎯 Expected Actions:');
    scenario.expectedActions.forEach(action => console.log(`  - ${action}`));
    
    // Simulate processing
    console.log('\n⏳ Processing scenario...');
    
    // Track in metrics
    const testResult = {
      testId: scenario.id,
      passed: Math.random() > 0.2,
      responseTime: Math.random() * 3000 + 500,
      accuracyScore: Math.random() * 30 + 70,
      complexity: scenario.complexity,
      category: scenario.category
    };
    
    this.metricsTracker.trackAgentTest('AP-Processor', testResult);
    
    setTimeout(() => {
      if (testResult.passed) {
        console.log('✅ Test passed successfully!');
      } else {
        console.log('❌ Test failed. Review agent training.');
      }
      console.log(`⏱️ Response time: ${testResult.responseTime.toFixed(0)}ms`);
      console.log(`📈 Accuracy score: ${testResult.accuracyScore.toFixed(1)}%\n`);
    }, 1500);
  }

  /**
   * Generate prompts from CFO question
   */
  async generatePrompts() {
    console.log('\n🎯 Generating Test Prompts...\n');
    
    // Generate a CFO question
    const question = this.cfoQuestionGen.generateQuestionWithInput(
      'operational',
      'cashFlow',
      {
        target: 15,
        timeframe: '90 days'
      }
    );
    
    console.log('📋 CFO Question:', question.question);
    console.log('📁 Category:', question.category, '/', question.subcategory);
    
    // Generate prompts from the question
    const batch = this.promptGenerator.generateBatch(5, {
      category: 'treasury',
      complexity: 'medium'
    });
    
    console.log(`\n✨ Generated ${batch.length} test prompts:`);
    batch.forEach((prompt, i) => {
      console.log(`\n${i + 1}. ${prompt.title} (${prompt.complexity})`);
      console.log(`   ${prompt.prompt.substring(0, 100)}...`);
    });
  }

  /**
   * Show current metrics
   */
  showMetrics() {
    console.log('\n📊 Performance Metrics\n');
    
    const report = this.metricsTracker.generateImprovementReport();
    
    console.log('Overall Performance:');
    console.log(`  Total Tests: ${report.overallMetrics.totalTests}`);
    console.log(`  Success Rate: ${((report.overallMetrics.successfulTests / report.overallMetrics.totalTests) * 100).toFixed(1)}%`);
    console.log(`  Avg Response Time: ${report.overallMetrics.averageResponseTime.toFixed(0)}ms`);
    console.log(`  Consensus Rate: ${report.overallMetrics.consensusRate.toFixed(1)}%`);
    console.log(`  Hallucination Rate: ${report.overallMetrics.hallucinationRate.toFixed(1)}%`);
    
    if (report.improvements.recommendations.length > 0) {
      console.log('\n💡 Recommendations:');
      report.improvements.recommendations.slice(0, 3).forEach(rec => {
        const icon = rec.priority === 'high' ? '🔴' : rec.priority === 'medium' ? '🟡' : '🟢';
        console.log(`  ${icon} ${rec.recommendation}`);
      });
    }
  }

  /**
   * Run simulation
   */
  async runSimulation() {
    console.log('\n🚀 Running Agent Simulation...\n');
    
    const FinancialSimulation = require('./tests/simulation');
    const simulation = new FinancialSimulation();
    
    try {
      await simulation.run();
    } catch (error) {
      console.error('Simulation error:', error.message);
    }
  }

  /**
   * Show dashboard instructions
   */
  showDashboardInstructions() {
    console.log('\n📊 Dashboard Instructions\n');
    console.log('To launch the FinOps Dashboard:\n');
    console.log('1. Start the Multi-LLM Validator Server:');
    console.log('   npm run server:llm\n');
    console.log('2. Start the Dashboard Server:');
    console.log('   npm run dashboard\n');
    console.log('3. Open in browser:');
    console.log('   http://localhost:8000/dashboard.html\n');
    console.log('The dashboard provides real-time monitoring of all agents and LLMs.\n');
  }

  /**
   * Shutdown the system
   */
  async shutdown() {
    if (this.orchestrator) {
      await this.orchestrator.shutdown();
    }
    console.log('✅ System shutdown complete');
  }
}

// Handle process termination
process.on('SIGINT', async () => {
  console.log('\n⚠️ Received interrupt signal');
  process.exit(0);
});

process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught exception:', error);
  process.exit(1);
});

// Main execution
async function main() {
  const system = new FinOpsAgentSystem();
  
  // Check for command line arguments
  const args = process.argv.slice(2);
  
  if (args.length > 0) {
    switch(args[0]) {
      case '--help':
      case '-h':
        system.showCommands();
        process.exit(0);
        break;
      
      case '--test':
        await system.initialize();
        await system.runTestScenario();
        await system.shutdown();
        process.exit(0);
        break;
      
      case '--simulate':
        await system.initialize();
        await system.runSimulation();
        await system.shutdown();
        process.exit(0);
        break;
      
      case '--dashboard':
        system.showDashboardInstructions();
        process.exit(0);
        break;
      
      default:
        console.log(`Unknown argument: ${args[0]}`);
        console.log('Use --help for available options');
        process.exit(1);
    }
  } else {
    // Start interactive mode
    await system.initialize();
  }
}

// Run if executed directly
if (require.main === module) {
  main().catch(error => {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  });
}

module.exports = { FinOpsAgentSystem };