/**
 * Financial Agent Testing Framework
 * Tests agent responses to generated prompts and tracks performance
 */

const FinancialPromptGenerator = require('../tools/prompt-generator');
const MessageProtocol = require('../utils/message-protocol');
const FinancialOrchestrator = require('../agents/core/orchestrator');

class AgentTestFramework {
  constructor(config = {}) {
    this.promptGenerator = new FinancialPromptGenerator();
    this.orchestrator = null;
    this.config = {
      verbose: config.verbose || false,
      maxConcurrent: config.maxConcurrent || 5,
      timeoutMs: config.timeoutMs || 30000,
      saveResults: config.saveResults || true,
      resultsPath: config.resultsPath || './test-results'
    };
    this.testResults = {
      startTime: null,
      endTime: null,
      totalTests: 0,
      passed: 0,
      failed: 0,
      errors: [],
      agentMetrics: {},
      scenarioResults: []
    };
  }

  /**
   * Initialize test framework
   */
  async initialize() {
    console.log('Initializing Agent Test Framework...');
    
    // Initialize orchestrator
    this.orchestrator = new FinancialOrchestrator(require('../config/agents.json'));
    await this.orchestrator.initialize();
    
    // Initialize result tracking
    this.testResults.startTime = new Date().toISOString();
    
    console.log('Test framework initialized');
  }

  /**
   * Run a single test scenario
   */
  async runScenario(scenario) {
    const testRun = {
      scenarioId: scenario.id,
      title: scenario.title,
      category: scenario.category,
      subcategory: scenario.subcategory,
      complexity: scenario.complexity,
      startTime: Date.now(),
      endTime: null,
      duration: null,
      passed: false,
      actualActions: [],
      expectedActions: scenario.expectedActions,
      successCriteria: scenario.successCriteria,
      criteriasMet: [],
      errors: [],
      agentResponses: []
    };

    try {
      if (this.config.verbose) {
        console.log(`\nRunning: ${scenario.title} (${scenario.complexity})`);
        console.log(`Prompt: ${scenario.prompt}`);
      }

      // Determine target agent based on category
      const targetAgent = this.getTargetAgent(scenario.category, scenario.subcategory);
      
      // Create test message
      const message = MessageProtocol.createRequest(
        'Test-Framework',
        targetAgent,
        'process_scenario',
        {
          prompt: scenario.prompt,
          context: scenario.variables,
          expectedOutcome: scenario.successCriteria
        },
        { priority: this.getPriorityFromComplexity(scenario.complexity) }
      );

      // Send to orchestrator and wait for response
      const response = await this.sendAndWaitForResponse(message, this.config.timeoutMs);
      testRun.agentResponses.push(response);

      // Analyze response
      const analysis = this.analyzeResponse(response, scenario);
      testRun.actualActions = analysis.actions;
      testRun.criteriasMet = analysis.criteriasMet;
      testRun.passed = analysis.passed;

      if (this.config.verbose) {
        console.log(`✓ Result: ${testRun.passed ? 'PASSED' : 'FAILED'}`);
        if (!testRun.passed) {
          console.log(`  Missing criteria: ${scenario.successCriteria.filter(c => !testRun.criteriasMet.includes(c)).join(', ')}`);
        }
      }

    } catch (error) {
      testRun.errors.push(error.message);
      testRun.passed = false;
      
      if (this.config.verbose) {
        console.error(`✗ Error: ${error.message}`);
      }
    }

    // Record timing
    testRun.endTime = Date.now();
    testRun.duration = testRun.endTime - testRun.startTime;

    // Update metrics
    this.updateMetrics(testRun);

    return testRun;
  }

  /**
   * Run batch of scenarios
   */
  async runBatch(scenarios) {
    console.log(`\nRunning batch of ${scenarios.length} scenarios...`);
    
    const results = [];
    const batches = this.chunk(scenarios, this.config.maxConcurrent);
    
    for (const batch of batches) {
      const batchPromises = batch.map(scenario => this.runScenario(scenario));
      const batchResults = await Promise.allSettled(batchPromises);
      
      batchResults.forEach((result, index) => {
        if (result.status === 'fulfilled') {
          results.push(result.value);
        } else {
          results.push({
            scenarioId: batch[index].id,
            title: batch[index].title,
            passed: false,
            errors: [result.reason.toString()]
          });
        }
      });
    }
    
    return results;
  }

  /**
   * Run standard test suite
   */
  async runStandardSuite() {
    console.log('\n=== Running Standard Test Suite ===\n');
    
    const suiteResults = {
      suiteName: 'Standard',
      categories: {}
    };

    // Test each category
    for (const category of Object.keys(this.promptGenerator.scenarios)) {
      console.log(`\nTesting ${category.toUpperCase()} agents...`);
      
      const categoryResults = {
        subcategories: {}
      };

      for (const subcategory of Object.keys(this.promptGenerator.scenarios[category])) {
        console.log(`  - ${subcategory}`);
        
        // Generate test scenarios
        const scenarios = this.promptGenerator.generateBatch(3, { category, subcategory });
        
        // Run tests
        const results = await this.runBatch(scenarios);
        categoryResults.subcategories[subcategory] = results;
        
        // Add to overall results
        this.testResults.scenarioResults.push(...results);
      }
      
      suiteResults.categories[category] = categoryResults;
    }

    return suiteResults;
  }

  /**
   * Run stress test
   */
  async runStressTest() {
    console.log('\n=== Running Stress Test ===\n');
    
    const stressTest = this.promptGenerator.generateStressTest();
    console.log(`Generated ${stressTest.totalCount} scenarios (${stressTest.criticalCount} critical)`);
    
    const startTime = Date.now();
    const results = await this.runBatch(stressTest.scenarios);
    const duration = Date.now() - startTime;
    
    const stressResults = {
      testId: stressTest.id,
      totalScenarios: stressTest.totalCount,
      criticalScenarios: stressTest.criticalCount,
      duration: duration,
      throughput: (stressTest.totalCount / (duration / 1000)).toFixed(2),
      results: results,
      summary: {
        passed: results.filter(r => r.passed).length,
        failed: results.filter(r => !r.passed).length,
        averageResponseTime: (results.reduce((sum, r) => sum + (r.duration || 0), 0) / results.length).toFixed(2)
      }
    };

    console.log(`\nStress Test Complete:`);
    console.log(`  Duration: ${(duration / 1000).toFixed(2)}s`);
    console.log(`  Throughput: ${stressResults.throughput} scenarios/sec`);
    console.log(`  Success Rate: ${((stressResults.summary.passed / stressTest.totalCount) * 100).toFixed(1)}%`);
    
    return stressResults;
  }

  /**
   * Run progressive difficulty test
   */
  async runProgressiveTest() {
    console.log('\n=== Running Progressive Difficulty Test ===\n');
    
    const progressiveTest = this.promptGenerator.generateProgressiveTest();
    const levelResults = [];
    
    for (const level of progressiveTest.levels) {
      console.log(`\nLevel ${level.level}: ${level.description}`);
      console.log(`  Running ${level.scenarios.length} scenarios...`);
      
      const results = await this.runBatch(level.scenarios);
      const levelSummary = {
        level: level.level,
        description: level.description,
        totalScenarios: level.scenarios.length,
        passed: results.filter(r => r.passed).length,
        failed: results.filter(r => !r.passed).length,
        successRate: ((results.filter(r => r.passed).length / level.scenarios.length) * 100).toFixed(1),
        averageTime: (results.reduce((sum, r) => sum + (r.duration || 0), 0) / results.length).toFixed(2),
        results: results
      };
      
      levelResults.push(levelSummary);
      
      console.log(`  Success Rate: ${levelSummary.successRate}%`);
      console.log(`  Average Time: ${levelSummary.averageTime}ms`);
      
      // Stop if success rate drops below threshold
      if (parseFloat(levelSummary.successRate) < 50) {
        console.log(`  ⚠ Success rate below 50%, stopping progression`);
        break;
      }
    }
    
    return {
      testId: progressiveTest.id,
      levels: levelResults,
      maxLevelPassed: levelResults.filter(l => parseFloat(l.successRate) >= 70).length
    };
  }

  /**
   * Determine target agent based on scenario
   */
  getTargetAgent(category, subcategory) {
    const agentMapping = {
      ap: {
        invoice_processing: 'AP-Processor',
        vendor_management: 'AP-Processor'
      },
      ar: {
        collections: 'AR-Processor',
        credit_management: 'AR-Processor'
      },
      controller: {
        month_end: 'Financial-Controller',
        reporting: 'Financial-Controller'
      },
      treasury: {
        cash_management: 'Treasury-Manager'
      },
      compliance: {
        audit: 'Audit-Manager',
        tax: 'Tax-Compliance-Specialist'
      },
      crisis: {
        fraud: 'CFO-Agent',
        liquidity: 'Treasury-Manager'
      }
    };
    
    return agentMapping[category]?.[subcategory] || 'Financial-Controller';
  }

  /**
   * Get priority from complexity
   */
  getPriorityFromComplexity(complexity) {
    const mapping = {
      low: 'low',
      medium: 'medium',
      high: 'high',
      critical: 'critical'
    };
    return mapping[complexity] || 'medium';
  }

  /**
   * Send message and wait for response
   */
  async sendAndWaitForResponse(message, timeoutMs) {
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error(`Timeout waiting for response (${timeoutMs}ms)`));
      }, timeoutMs);

      // In real implementation, this would integrate with orchestrator
      // For now, simulate response
      setTimeout(() => {
        clearTimeout(timeout);
        resolve({
          success: true,
          actions: ['action1', 'action2'],
          message: 'Scenario processed successfully',
          data: {}
        });
      }, Math.random() * 1000 + 500);
    });
  }

  /**
   * Analyze agent response
   */
  analyzeResponse(response, scenario) {
    const analysis = {
      actions: [],
      criteriasMet: [],
      passed: false
    };

    // Extract actions from response
    if (response.actions) {
      analysis.actions = response.actions;
    }

    // Check success criteria
    scenario.successCriteria.forEach(criteria => {
      // Simple check - in reality would be more sophisticated
      if (response.message && response.message.toLowerCase().includes(criteria.toLowerCase())) {
        analysis.criteriasMet.push(criteria);
      }
    });

    // Determine if test passed
    analysis.passed = analysis.criteriasMet.length >= scenario.successCriteria.length * 0.7; // 70% threshold

    return analysis;
  }

  /**
   * Update test metrics
   */
  updateMetrics(testRun) {
    this.testResults.totalTests++;
    
    if (testRun.passed) {
      this.testResults.passed++;
    } else {
      this.testResults.failed++;
      if (testRun.errors.length > 0) {
        this.testResults.errors.push(...testRun.errors);
      }
    }

    // Update agent-specific metrics
    const agent = testRun.targetAgent || 'unknown';
    if (!this.testResults.agentMetrics[agent]) {
      this.testResults.agentMetrics[agent] = {
        totalTests: 0,
        passed: 0,
        failed: 0,
        totalDuration: 0,
        averageResponseTime: 0
      };
    }
    
    const agentMetrics = this.testResults.agentMetrics[agent];
    agentMetrics.totalTests++;
    if (testRun.passed) {
      agentMetrics.passed++;
    } else {
      agentMetrics.failed++;
    }
    agentMetrics.totalDuration += testRun.duration || 0;
    agentMetrics.averageResponseTime = agentMetrics.totalDuration / agentMetrics.totalTests;
  }

  /**
   * Generate test report
   */
  generateReport() {
    this.testResults.endTime = new Date().toISOString();
    
    const report = {
      summary: {
        totalTests: this.testResults.totalTests,
        passed: this.testResults.passed,
        failed: this.testResults.failed,
        successRate: ((this.testResults.passed / this.testResults.totalTests) * 100).toFixed(2) + '%',
        duration: new Date(this.testResults.endTime) - new Date(this.testResults.startTime),
        startTime: this.testResults.startTime,
        endTime: this.testResults.endTime
      },
      agentPerformance: Object.entries(this.testResults.agentMetrics).map(([agent, metrics]) => ({
        agent,
        ...metrics,
        successRate: ((metrics.passed / metrics.totalTests) * 100).toFixed(2) + '%',
        averageResponseTime: metrics.averageResponseTime.toFixed(2) + 'ms'
      })),
      errors: this.testResults.errors,
      recommendations: this.generateRecommendations()
    };

    return report;
  }

  /**
   * Generate recommendations based on test results
   */
  generateRecommendations() {
    const recommendations = [];
    
    // Check overall success rate
    const successRate = (this.testResults.passed / this.testResults.totalTests) * 100;
    if (successRate < 80) {
      recommendations.push({
        severity: 'high',
        area: 'overall',
        recommendation: `Overall success rate is ${successRate.toFixed(1)}%. Review agent prompts and decision logic.`
      });
    }

    // Check individual agent performance
    Object.entries(this.testResults.agentMetrics).forEach(([agent, metrics]) => {
      const agentSuccessRate = (metrics.passed / metrics.totalTests) * 100;
      if (agentSuccessRate < 70) {
        recommendations.push({
          severity: 'medium',
          area: agent,
          recommendation: `${agent} has low success rate (${agentSuccessRate.toFixed(1)}%). Consider additional training or prompt refinement.`
        });
      }
      
      if (metrics.averageResponseTime > 5000) {
        recommendations.push({
          severity: 'low',
          area: agent,
          recommendation: `${agent} has slow response time (${metrics.averageResponseTime.toFixed(0)}ms). Optimize decision logic.`
        });
      }
    });

    // Check error patterns
    const errorPatterns = {};
    this.testResults.errors.forEach(error => {
      const pattern = error.split(':')[0];
      errorPatterns[pattern] = (errorPatterns[pattern] || 0) + 1;
    });
    
    Object.entries(errorPatterns).forEach(([pattern, count]) => {
      if (count > 5) {
        recommendations.push({
          severity: 'high',
          area: 'errors',
          recommendation: `Frequent error pattern: "${pattern}" (${count} occurrences). Investigate root cause.`
        });
      }
    });

    return recommendations;
  }

  /**
   * Save test results
   */
  async saveResults(filepath = null) {
    if (!this.config.saveResults) return;
    
    const fs = require('fs');
    const path = require('path');
    
    const resultsDir = path.dirname(filepath || this.config.resultsPath);
    if (!fs.existsSync(resultsDir)) {
      fs.mkdirSync(resultsDir, { recursive: true });
    }
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = filepath || path.join(this.config.resultsPath, `test-results-${timestamp}.json`);
    
    const report = this.generateReport();
    fs.writeFileSync(filename, JSON.stringify(report, null, 2));
    
    console.log(`\nTest results saved to: ${filename}`);
    
    return filename;
  }

  /**
   * Utility: Chunk array
   */
  chunk(array, size) {
    const chunks = [];
    for (let i = 0; i < array.length; i += size) {
      chunks.push(array.slice(i, i + size));
    }
    return chunks;
  }

  /**
   * Cleanup
   */
  async cleanup() {
    if (this.orchestrator) {
      await this.orchestrator.shutdown();
    }
  }
}

module.exports = AgentTestFramework;