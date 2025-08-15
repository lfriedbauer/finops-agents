#!/usr/bin/env node

/**
 * Interactive Prompt Testing Tool
 * Test individual prompts or run batch tests
 */

const FinancialPromptGenerator = require('../tools/prompt-generator');
const readline = require('readline');
const fs = require('fs');
const path = require('path');

class InteractivePromptTester {
  constructor() {
    this.generator = new FinancialPromptGenerator();
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
    this.testHistory = [];
  }

  /**
   * Start interactive session
   */
  async start() {
    console.log(`
╔══════════════════════════════════════════════╗
║    FinOps Agent Prompt Testing Tool v1.0     ║
║         Interactive Scenario Generator        ║
╚══════════════════════════════════════════════╝
    `);

    await this.showMenu();
  }

  /**
   * Show main menu
   */
  async showMenu() {
    console.log(`
Select an option:
  1. Generate Single Scenario
  2. Generate Batch Scenarios
  3. Generate Stress Test
  4. Generate Progressive Test
  5. View Categories
  6. Export Scenarios
  7. Test Specific Agent
  8. View Statistics
  9. Exit

`);

    const choice = await this.prompt('Enter choice (1-9): ');
    
    switch(choice) {
      case '1':
        await this.generateSingle();
        break;
      case '2':
        await this.generateBatch();
        break;
      case '3':
        await this.generateStress();
        break;
      case '4':
        await this.generateProgressive();
        break;
      case '5':
        await this.viewCategories();
        break;
      case '6':
        await this.exportScenarios();
        break;
      case '7':
        await this.testSpecificAgent();
        break;
      case '8':
        await this.viewStatistics();
        break;
      case '9':
        this.exit();
        return;
      default:
        console.log('Invalid choice. Please try again.');
    }
    
    await this.showMenu();
  }

  /**
   * Generate single scenario
   */
  async generateSingle() {
    console.log('\n=== Generate Single Scenario ===\n');
    
    // Show categories
    const categories = Object.keys(this.generator.scenarios);
    console.log('Available categories:');
    categories.forEach((cat, i) => console.log(`  ${i + 1}. ${cat}`));
    
    const catIndex = parseInt(await this.prompt('\nSelect category (number): ')) - 1;
    if (catIndex < 0 || catIndex >= categories.length) {
      console.log('Invalid selection');
      return;
    }
    
    const category = categories[catIndex];
    
    // Show subcategories
    const subcategories = Object.keys(this.generator.scenarios[category]);
    console.log('\nAvailable subcategories:');
    subcategories.forEach((sub, i) => console.log(`  ${i + 1}. ${sub}`));
    
    const subIndex = parseInt(await this.prompt('\nSelect subcategory (number): ')) - 1;
    if (subIndex < 0 || subIndex >= subcategories.length) {
      console.log('Invalid selection');
      return;
    }
    
    const subcategory = subcategories[subIndex];
    
    // Generate scenario
    const scenario = this.generator.generateScenario(category, subcategory);
    this.testHistory.push(scenario);
    
    // Display scenario
    this.displayScenario(scenario);
    
    // Ask if user wants to save
    const save = await this.prompt('\nSave this scenario? (y/n): ');
    if (save.toLowerCase() === 'y') {
      await this.saveScenario(scenario);
    }
  }

  /**
   * Generate batch scenarios
   */
  async generateBatch() {
    console.log('\n=== Generate Batch Scenarios ===\n');
    
    const count = parseInt(await this.prompt('Number of scenarios to generate: '));
    const complexity = await this.prompt('Complexity filter (low/medium/high/critical/all): ');
    
    const options = {};
    if (complexity !== 'all') {
      options.complexity = complexity;
    }
    
    console.log(`\nGenerating ${count} scenarios...`);
    const scenarios = this.generator.generateBatch(count, options);
    
    // Display summary
    console.log(`\n✅ Generated ${scenarios.length} scenarios`);
    
    const summary = this.summarizeScenarios(scenarios);
    console.log('\nSummary:');
    console.log(`  Categories: ${Object.keys(summary.categories).join(', ')}`);
    console.log(`  Complexity: ${Object.entries(summary.complexity).map(([k, v]) => `${k}:${v}`).join(', ')}`);
    
    // Save batch
    const save = await this.prompt('\nSave batch? (y/n): ');
    if (save.toLowerCase() === 'y') {
      await this.saveBatch(scenarios);
    }
    
    this.testHistory.push(...scenarios);
  }

  /**
   * Generate stress test
   */
  async generateStress() {
    console.log('\n=== Generate Stress Test ===\n');
    
    const stressTest = this.generator.generateStressTest();
    
    console.log(`Generated stress test: ${stressTest.id}`);
    console.log(`  Total scenarios: ${stressTest.totalCount}`);
    console.log(`  Critical scenarios: ${stressTest.criticalCount}`);
    console.log(`  Expected duration: ${stressTest.expectedDuration}s`);
    
    // Display first few scenarios
    console.log('\nFirst 5 scenarios:');
    stressTest.scenarios.slice(0, 5).forEach((s, i) => {
      console.log(`  ${i + 1}. [${s.complexity}] ${s.title}`);
    });
    
    // Save test
    const save = await this.prompt('\nSave stress test? (y/n): ');
    if (save.toLowerCase() === 'y') {
      const filename = `stress-test-${Date.now()}.json`;
      fs.writeFileSync(
        path.join('./test-scenarios', filename),
        JSON.stringify(stressTest, null, 2)
      );
      console.log(`Saved to: test-scenarios/${filename}`);
    }
  }

  /**
   * Generate progressive test
   */
  async generateProgressive() {
    console.log('\n=== Generate Progressive Test ===\n');
    
    const test = this.generator.generateProgressiveTest();
    
    console.log(`Generated progressive test: ${test.id}`);
    console.log('\nLevels:');
    test.levels.forEach(level => {
      console.log(`  Level ${level.level}: ${level.description}`);
      console.log(`    Scenarios: ${level.scenarios.length}`);
    });
    
    // Save test
    const save = await this.prompt('\nSave progressive test? (y/n): ');
    if (save.toLowerCase() === 'y') {
      const filename = `progressive-test-${Date.now()}.json`;
      fs.writeFileSync(
        path.join('./test-scenarios', filename),
        JSON.stringify(test, null, 2)
      );
      console.log(`Saved to: test-scenarios/${filename}`);
    }
  }

  /**
   * View categories and scenarios
   */
  async viewCategories() {
    console.log('\n=== Available Categories and Scenarios ===\n');
    
    Object.entries(this.generator.scenarios).forEach(([category, subcats]) => {
      console.log(`\n${category.toUpperCase()}:`);
      Object.entries(subcats).forEach(([subcat, scenarios]) => {
        console.log(`  ${subcat}: ${scenarios.length} scenarios`);
        scenarios.forEach(s => {
          console.log(`    - ${s.title} (${s.complexity})`);
        });
      });
    });
  }

  /**
   * Test specific agent
   */
  async testSpecificAgent() {
    console.log('\n=== Test Specific Agent ===\n');
    
    const agents = [
      'AP-Processor',
      'AR-Processor',
      'Financial-Controller',
      'Treasury-Manager',
      'Tax-Compliance-Specialist',
      'Audit-Manager',
      'Payroll-Processor',
      'Expense-Analyst',
      'Risk-Assessor',
      'CFO-Agent'
    ];
    
    console.log('Available agents:');
    agents.forEach((agent, i) => console.log(`  ${i + 1}. ${agent}`));
    
    const agentIndex = parseInt(await this.prompt('\nSelect agent (number): ')) - 1;
    if (agentIndex < 0 || agentIndex >= agents.length) {
      console.log('Invalid selection');
      return;
    }
    
    const agent = agents[agentIndex];
    const count = parseInt(await this.prompt('Number of test scenarios: '));
    
    // Map agent to categories
    const agentCategories = this.getAgentCategories(agent);
    console.log(`\nGenerating ${count} scenarios for ${agent}...`);
    
    const scenarios = [];
    for (let i = 0; i < count; i++) {
      const cat = this.generator.randomFromArray(agentCategories.categories);
      const subcat = this.generator.randomFromArray(agentCategories.subcategories[cat]);
      scenarios.push(this.generator.generateScenario(cat, subcat));
    }
    
    // Display scenarios
    console.log(`\n✅ Generated ${scenarios.length} scenarios for ${agent}`);
    scenarios.forEach((s, i) => {
      console.log(`  ${i + 1}. [${s.complexity}] ${s.title}`);
    });
    
    // Save scenarios
    const save = await this.prompt('\nSave agent test scenarios? (y/n): ');
    if (save.toLowerCase() === 'y') {
      const filename = `${agent.toLowerCase()}-test-${Date.now()}.json`;
      fs.writeFileSync(
        path.join('./test-scenarios', filename),
        JSON.stringify(scenarios, null, 2)
      );
      console.log(`Saved to: test-scenarios/${filename}`);
    }
  }

  /**
   * View statistics
   */
  async viewStatistics() {
    console.log('\n=== Test Statistics ===\n');
    
    const metrics = this.generator.getMetrics();
    console.log('Generator Metrics:');
    console.log(`  Scenarios generated: ${metrics.generated}`);
    console.log(`  Scenarios executed: ${metrics.executed}`);
    console.log(`  Successful: ${metrics.successful}`);
    console.log(`  Failed: ${metrics.failed}`);
    
    if (this.testHistory.length > 0) {
      console.log('\nSession History:');
      console.log(`  Total scenarios: ${this.testHistory.length}`);
      
      const summary = this.summarizeScenarios(this.testHistory);
      console.log(`  Categories: ${Object.entries(summary.categories).map(([k, v]) => `${k}:${v}`).join(', ')}`);
      console.log(`  Complexity: ${Object.entries(summary.complexity).map(([k, v]) => `${k}:${v}`).join(', ')}`);
    }
  }

  /**
   * Export scenarios
   */
  async exportScenarios() {
    if (this.testHistory.length === 0) {
      console.log('No scenarios to export. Generate some first.');
      return;
    }
    
    console.log(`\n=== Export ${this.testHistory.length} Scenarios ===\n`);
    
    const format = await this.prompt('Export format (json/csv): ');
    const filename = await this.prompt('Filename (without extension): ');
    
    const exported = this.generator.exportScenarios(this.testHistory, format);
    const ext = format === 'json' ? 'json' : 'csv';
    const filepath = path.join('./test-scenarios', `${filename}.${ext}`);
    
    fs.writeFileSync(filepath, exported);
    console.log(`✅ Exported to: ${filepath}`);
  }

  /**
   * Display scenario details
   */
  displayScenario(scenario) {
    console.log('\n' + '='.repeat(60));
    console.log(`ID: ${scenario.id}`);
    console.log(`Title: ${scenario.title}`);
    console.log(`Category: ${scenario.category} / ${scenario.subcategory}`);
    console.log(`Complexity: ${scenario.complexity}`);
    console.log('\nPrompt:');
    console.log('  ' + scenario.prompt);
    console.log('\nExpected Actions:');
    scenario.expectedActions.forEach(action => console.log(`  - ${action}`));
    console.log('\nSuccess Criteria:');
    scenario.successCriteria.forEach(criteria => console.log(`  ✓ ${criteria}`));
    console.log('='.repeat(60));
  }

  /**
   * Save scenario to file
   */
  async saveScenario(scenario) {
    const dir = './test-scenarios';
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    
    const filename = `scenario-${scenario.id}.json`;
    fs.writeFileSync(
      path.join(dir, filename),
      JSON.stringify(scenario, null, 2)
    );
    console.log(`Saved to: test-scenarios/${filename}`);
  }

  /**
   * Save batch of scenarios
   */
  async saveBatch(scenarios) {
    const dir = './test-scenarios';
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    
    const filename = `batch-${Date.now()}.json`;
    fs.writeFileSync(
      path.join(dir, filename),
      JSON.stringify(scenarios, null, 2)
    );
    console.log(`Saved ${scenarios.length} scenarios to: test-scenarios/${filename}`);
  }

  /**
   * Summarize scenarios
   */
  summarizeScenarios(scenarios) {
    const summary = {
      categories: {},
      complexity: {},
      total: scenarios.length
    };
    
    scenarios.forEach(s => {
      summary.categories[s.category] = (summary.categories[s.category] || 0) + 1;
      summary.complexity[s.complexity] = (summary.complexity[s.complexity] || 0) + 1;
    });
    
    return summary;
  }

  /**
   * Get categories for specific agent
   */
  getAgentCategories(agent) {
    const mapping = {
      'AP-Processor': {
        categories: ['ap'],
        subcategories: { ap: ['invoice_processing', 'vendor_management'] }
      },
      'AR-Processor': {
        categories: ['ar'],
        subcategories: { ar: ['collections', 'credit_management'] }
      },
      'Financial-Controller': {
        categories: ['controller'],
        subcategories: { controller: ['month_end', 'reporting'] }
      },
      'Treasury-Manager': {
        categories: ['treasury', 'crisis'],
        subcategories: { 
          treasury: ['cash_management'],
          crisis: ['liquidity']
        }
      },
      'Tax-Compliance-Specialist': {
        categories: ['compliance'],
        subcategories: { compliance: ['tax'] }
      },
      'Audit-Manager': {
        categories: ['compliance'],
        subcategories: { compliance: ['audit'] }
      },
      'CFO-Agent': {
        categories: ['crisis', 'controller'],
        subcategories: {
          crisis: ['fraud', 'liquidity'],
          controller: ['month_end', 'reporting']
        }
      }
    };
    
    return mapping[agent] || mapping['Financial-Controller'];
  }

  /**
   * Prompt helper
   */
  prompt(question) {
    return new Promise(resolve => {
      this.rl.question(question, resolve);
    });
  }

  /**
   * Exit
   */
  exit() {
    console.log('\nThank you for using the FinOps Agent Prompt Tester!');
    console.log(`Generated ${this.generator.getMetrics().generated} scenarios this session.\n`);
    this.rl.close();
    process.exit(0);
  }
}

// Run interactive tester
if (require.main === module) {
  const tester = new InteractivePromptTester();
  tester.start().catch(console.error);
}

module.exports = InteractivePromptTester;