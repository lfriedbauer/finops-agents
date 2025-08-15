#!/usr/bin/env node

/**
 * FinOps Agent Test Runner
 * Execute comprehensive tests and track performance
 */

const AgentTestFramework = require('./agent-test-framework');
const FinancialPromptGenerator = require('../tools/prompt-generator');
const fs = require('fs');
const path = require('path');

class TestRunner {
  constructor() {
    this.framework = new AgentTestFramework({
      verbose: true,
      maxConcurrent: 5,
      timeoutMs: 30000,
      saveResults: true,
      resultsPath: './test-results'
    });
    this.promptGenerator = new FinancialPromptGenerator();
  }

  /**
   * Main test execution
   */
  async run() {
    console.log(`
╔══════════════════════════════════════════════╗
║     FinOps Agent Testing Framework v1.0      ║
║          Comprehensive Test Suite             ║
╚══════════════════════════════════════════════╝
    `);

    try {
      // Initialize framework
      await this.framework.initialize();
      
      // Run test suites based on command line arguments
      const args = process.argv.slice(2);
      const testType = args[0] || 'all';
      
      let results = {};
      
      switch(testType) {
        case 'standard':
          results = await this.runStandardTests();
          break;
        case 'stress':
          results = await this.runStressTests();
          break;
        case 'progressive':
          results = await this.runProgressiveTests();
          break;
        case 'specific':
          results = await this.runSpecificTests(args[1], args[2]);
          break;
        case 'scenario':
          results = await this.runCustomScenario(args[1]);
          break;
        case 'all':
        default:
          results = await this.runAllTests();
          break;
      }
      
      // Generate and display report
      await this.displayResults(results);
      
      // Save results
      const reportFile = await this.framework.saveResults();
      
      // Generate performance dashboard
      await this.generateDashboard(results, reportFile);
      
    } catch (error) {
      console.error('Test execution failed:', error);
      process.exit(1);
    } finally {
      await this.framework.cleanup();
    }
  }

  /**
   * Run standard test suite
   */
  async runStandardTests() {
    console.log('\n📋 Starting Standard Test Suite...\n');
    return await this.framework.runStandardSuite();
  }

  /**
   * Run stress tests
   */
  async runStressTests() {
    console.log('\n🔥 Starting Stress Tests...\n');
    return await this.framework.runStressTest();
  }

  /**
   * Run progressive difficulty tests
   */
  async runProgressiveTests() {
    console.log('\n📈 Starting Progressive Difficulty Tests...\n');
    return await this.framework.runProgressiveTest();
  }

  /**
   * Run specific category tests
   */
  async runSpecificTests(category, subcategory) {
    console.log(`\n🎯 Testing specific: ${category}/${subcategory || 'all'}\n`);
    
    if (!category) {
      console.error('Please specify a category');
      process.exit(1);
    }
    
    const scenarios = this.promptGenerator.generateBatch(10, { 
      category, 
      subcategory: subcategory || undefined 
    });
    
    return await this.framework.runBatch(scenarios);
  }

  /**
   * Run custom scenario
   */
  async runCustomScenario(scenarioPath) {
    console.log(`\n🔧 Running custom scenario: ${scenarioPath}\n`);
    
    if (!scenarioPath || !fs.existsSync(scenarioPath)) {
      console.error('Scenario file not found');
      process.exit(1);
    }
    
    const scenario = JSON.parse(fs.readFileSync(scenarioPath, 'utf8'));
    return await this.framework.runScenario(scenario);
  }

  /**
   * Run all test suites
   */
  async runAllTests() {
    console.log('\n🚀 Running Complete Test Suite...\n');
    
    const results = {
      timestamp: new Date().toISOString(),
      standard: await this.runStandardTests(),
      stress: await this.runStressTests(),
      progressive: await this.runProgressiveTests()
    };
    
    return results;
  }

  /**
   * Display test results
   */
  async displayResults(results) {
    const report = this.framework.generateReport();
    
    console.log('\n' + '='.repeat(50));
    console.log('TEST RESULTS SUMMARY');
    console.log('='.repeat(50));
    
    // Overall metrics
    console.log('\n📊 Overall Performance:');
    console.log(`  Total Tests: ${report.summary.totalTests}`);
    console.log(`  Passed: ${report.summary.passed} ✅`);
    console.log(`  Failed: ${report.summary.failed} ❌`);
    console.log(`  Success Rate: ${report.summary.successRate}`);
    console.log(`  Duration: ${(report.summary.duration / 1000).toFixed(2)}s`);
    
    // Agent performance
    console.log('\n🤖 Agent Performance:');
    report.agentPerformance.forEach(agent => {
      const indicator = parseFloat(agent.successRate) >= 80 ? '✅' : '⚠️';
      console.log(`  ${agent.agent}: ${agent.successRate} success, ${agent.averageResponseTime} avg ${indicator}`);
    });
    
    // Recommendations
    if (report.recommendations.length > 0) {
      console.log('\n💡 Recommendations:');
      report.recommendations.forEach(rec => {
        const icon = rec.severity === 'high' ? '🔴' : rec.severity === 'medium' ? '🟡' : '🟢';
        console.log(`  ${icon} [${rec.area}] ${rec.recommendation}`);
      });
    }
    
    // Test categories breakdown
    if (results.categories) {
      console.log('\n📁 Category Breakdown:');
      Object.entries(results.categories).forEach(([category, data]) => {
        console.log(`\n  ${category.toUpperCase()}:`);
        Object.entries(data.subcategories).forEach(([subcat, tests]) => {
          const passed = tests.filter(t => t.passed).length;
          const total = tests.length;
          const rate = ((passed / total) * 100).toFixed(1);
          console.log(`    ${subcat}: ${passed}/${total} (${rate}%)`);
        });
      });
    }
    
    console.log('\n' + '='.repeat(50));
  }

  /**
   * Generate performance dashboard HTML
   */
  async generateDashboard(results, reportFile) {
    const dashboardHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>FinOps Agent Test Dashboard</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            padding: 20px;
        }
        .container { max-width: 1200px; margin: 0 auto; }
        .header {
            background: white;
            border-radius: 10px;
            padding: 30px;
            margin-bottom: 20px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.1);
        }
        h1 { color: #2d3748; margin-bottom: 10px; }
        .subtitle { color: #718096; }
        .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px; }
        .card {
            background: white;
            border-radius: 10px;
            padding: 20px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.1);
        }
        .metric { font-size: 2em; font-weight: bold; color: #2d3748; }
        .label { color: #718096; margin-bottom: 5px; }
        .success { color: #48bb78; }
        .warning { color: #ed8936; }
        .error { color: #f56565; }
        .progress-bar {
            width: 100%;
            height: 20px;
            background: #e2e8f0;
            border-radius: 10px;
            overflow: hidden;
            margin-top: 10px;
        }
        .progress-fill {
            height: 100%;
            background: linear-gradient(90deg, #48bb78 0%, #38a169 100%);
            transition: width 0.3s ease;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
        }
        th, td {
            text-align: left;
            padding: 10px;
            border-bottom: 1px solid #e2e8f0;
        }
        th { background: #f7fafc; font-weight: 600; }
        .timestamp { color: #a0aec0; font-size: 0.9em; margin-top: 20px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🏦 FinOps Agent Test Dashboard</h1>
            <p class="subtitle">Comprehensive Testing Results and Performance Metrics</p>
        </div>
        
        <div class="grid">
            <div class="card">
                <div class="label">Overall Success Rate</div>
                <div class="metric ${this.getColorClass(this.framework.testResults.passed / this.framework.testResults.totalTests * 100)}">
                    ${((this.framework.testResults.passed / this.framework.testResults.totalTests) * 100).toFixed(1)}%
                </div>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${(this.framework.testResults.passed / this.framework.testResults.totalTests) * 100}%"></div>
                </div>
            </div>
            
            <div class="card">
                <div class="label">Total Tests Run</div>
                <div class="metric">${this.framework.testResults.totalTests}</div>
                <small>✅ ${this.framework.testResults.passed} Passed | ❌ ${this.framework.testResults.failed} Failed</small>
            </div>
            
            <div class="card">
                <div class="label">Test Duration</div>
                <div class="metric">${((new Date(this.framework.testResults.endTime) - new Date(this.framework.testResults.startTime)) / 1000).toFixed(1)}s</div>
                <small>Average: ${(this.framework.testResults.scenarioResults.reduce((sum, r) => sum + (r.duration || 0), 0) / this.framework.testResults.scenarioResults.length / 1000).toFixed(2)}s per test</small>
            </div>
        </div>
        
        <div class="card" style="margin-top: 20px;">
            <h2 style="margin-bottom: 15px;">Agent Performance</h2>
            <table>
                <thead>
                    <tr>
                        <th>Agent</th>
                        <th>Tests</th>
                        <th>Success Rate</th>
                        <th>Avg Response</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    ${Object.entries(this.framework.testResults.agentMetrics).map(([agent, metrics]) => `
                        <tr>
                            <td><strong>${agent}</strong></td>
                            <td>${metrics.totalTests}</td>
                            <td class="${this.getColorClass((metrics.passed / metrics.totalTests) * 100)}">
                                ${((metrics.passed / metrics.totalTests) * 100).toFixed(1)}%
                            </td>
                            <td>${(metrics.averageResponseTime).toFixed(0)}ms</td>
                            <td>${this.getStatusEmoji((metrics.passed / metrics.totalTests) * 100)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
        
        <div class="card" style="margin-top: 20px;">
            <h2 style="margin-bottom: 15px;">Test Categories</h2>
            <div class="grid">
                ${results.categories ? Object.entries(results.categories).map(([category, data]) => `
                    <div style="padding: 15px; background: #f7fafc; border-radius: 8px;">
                        <h3 style="margin-bottom: 10px; color: #2d3748;">${category.toUpperCase()}</h3>
                        ${Object.entries(data.subcategories).map(([subcat, tests]) => {
                            const passed = tests.filter(t => t.passed).length;
                            const rate = (passed / tests.length) * 100;
                            return `
                                <div style="margin-bottom: 8px;">
                                    <div style="display: flex; justify-content: space-between;">
                                        <span>${subcat}</span>
                                        <span class="${this.getColorClass(rate)}">${rate.toFixed(0)}%</span>
                                    </div>
                                    <div class="progress-bar" style="height: 10px;">
                                        <div class="progress-fill" style="width: ${rate}%; background: ${this.getProgressColor(rate)};"></div>
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>
                `).join('') : ''}
            </div>
        </div>
        
        <div class="timestamp">
            Generated: ${new Date().toLocaleString()} | 
            <a href="${reportFile}" style="color: #667eea;">View Full Report</a>
        </div>
    </div>
</body>
</html>
    `;
    
    const dashboardPath = path.join('./test-results', `dashboard-${Date.now()}.html`);
    fs.writeFileSync(dashboardPath, dashboardHtml);
    console.log(`\n📊 Dashboard generated: ${dashboardPath}`);
    
    return dashboardPath;
  }

  /**
   * Helper: Get color class based on percentage
   */
  getColorClass(percentage) {
    if (percentage >= 80) return 'success';
    if (percentage >= 60) return 'warning';
    return 'error';
  }

  /**
   * Helper: Get status emoji
   */
  getStatusEmoji(percentage) {
    if (percentage >= 80) return '✅ Healthy';
    if (percentage >= 60) return '⚠️ Needs Attention';
    return '❌ Critical';
  }

  /**
   * Helper: Get progress bar color
   */
  getProgressColor(percentage) {
    if (percentage >= 80) return '#48bb78';
    if (percentage >= 60) return '#ed8936';
    return '#f56565';
  }
}

// Execute tests
if (require.main === module) {
  const runner = new TestRunner();
  runner.run().catch(console.error);
}

module.exports = TestRunner;