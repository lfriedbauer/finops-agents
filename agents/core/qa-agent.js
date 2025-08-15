/**
 * QA Agent - Quality Assurance and Verification
 * Responsible for checking all work before submission
 * Verifies actual execution, not just visual feedback
 */

class QAAgent {
    constructor() {
        this.testResults = [];
        this.criticalIssues = [];
        this.verificationLog = [];
    }

    /**
     * Main verification method - checks if system actually works
     */
    async verifySystem(orchestrator, options = {}) {
        console.log('\n🔍 QA Agent Starting System Verification...\n');
        
        const results = {
            timestamp: new Date().toISOString(),
            tests: [],
            criticalIssues: [],
            passed: false
        };

        // Test 1: Verify orchestrator exists and has agents
        const test1 = await this.verifyOrchestratorSetup(orchestrator);
        results.tests.push(test1);
        if (!test1.passed) results.criticalIssues.push(test1.issue);

        // Test 2: Verify task execution actually happens
        const test2 = await this.verifyTaskExecution(orchestrator);
        results.tests.push(test2);
        if (!test2.passed) results.criticalIssues.push(test2.issue);

        // Test 3: Verify queue processing
        const test3 = await this.verifyQueueProcessing(orchestrator);
        results.tests.push(test3);
        if (!test3.passed) results.criticalIssues.push(test3.issue);

        // Test 4: Verify data persistence
        const test4 = await this.verifyDataPersistence();
        results.tests.push(test4);
        if (!test4.passed) results.criticalIssues.push(test4.issue);

        // Test 5: Verify WebSocket broadcasting
        const test5 = await this.verifyWebSocketBroadcasting(orchestrator);
        results.tests.push(test5);
        if (!test5.passed) results.criticalIssues.push(test5.issue);

        // Calculate overall result
        results.passed = results.criticalIssues.length === 0;
        results.passedCount = results.tests.filter(t => t.passed).length;
        results.totalTests = results.tests.length;
        results.passRate = (results.passedCount / results.totalTests * 100).toFixed(1);

        this.generateReport(results);
        return results;
    }

    /**
     * Test 1: Verify orchestrator setup
     */
    async verifyOrchestratorSetup(orchestrator) {
        const test = {
            name: 'Orchestrator Setup',
            passed: false,
            issue: null,
            details: {}
        };

        try {
            // Check orchestrator exists
            if (!orchestrator) {
                test.issue = 'Orchestrator is null or undefined';
                return test;
            }

            // Check agents are loaded
            if (!orchestrator.agents || orchestrator.agents.size === 0) {
                test.issue = 'No agents registered in orchestrator';
                return test;
            }

            // Check each agent has execute method
            let missingExecute = [];
            orchestrator.agents.forEach((agent, name) => {
                if (!agent.implementation || !agent.implementation.execute) {
                    missingExecute.push(name);
                }
            });

            if (missingExecute.length > 0) {
                test.issue = `Agents missing execute method: ${missingExecute.join(', ')}`;
                return test;
            }

            test.passed = true;
            test.details = {
                agentCount: orchestrator.agents.size,
                agents: Array.from(orchestrator.agents.keys())
            };

        } catch (error) {
            test.issue = `Setup verification failed: ${error.message}`;
        }

        return test;
    }

    /**
     * Test 2: Verify task execution
     */
    async verifyTaskExecution(orchestrator) {
        const test = {
            name: 'Task Execution',
            passed: false,
            issue: null,
            details: {}
        };

        try {
            // Create a test task
            const testTask = {
                type: 'invoice_processing',
                description: 'QA Test: Process invoice QA-001',
                data: {
                    invoice_number: 'QA-001',
                    amount: 100,
                    vendor: 'QA Test Vendor'
                }
            };

            // Queue the task
            const taskId = orchestrator.queueTask(testTask);
            test.details.taskId = taskId;

            // Wait for processing (with timeout)
            const result = await this.waitForTaskCompletion(orchestrator, taskId, 5000);

            if (!result) {
                test.issue = 'Task was queued but never executed within 5 seconds';
                return test;
            }

            if (!result.executed) {
                test.issue = 'Task execution never started';
                return test;
            }

            test.passed = true;
            test.details.result = result;

        } catch (error) {
            test.issue = `Task execution test failed: ${error.message}`;
        }

        return test;
    }

    /**
     * Test 3: Verify queue processing
     */
    async verifyQueueProcessing(orchestrator) {
        const test = {
            name: 'Queue Processing',
            passed: false,
            issue: null,
            details: {}
        };

        try {
            // Check if processQueue method exists
            if (typeof orchestrator.processQueue !== 'function') {
                test.issue = 'processQueue method not found';
                return test;
            }

            // Check if queue exists
            if (!Array.isArray(orchestrator.executionQueue)) {
                test.issue = 'executionQueue is not an array';
                return test;
            }

            // Add multiple tasks and verify processing
            const taskIds = [];
            for (let i = 0; i < 3; i++) {
                const task = {
                    type: 'reconciliation',
                    description: `QA Queue Test ${i}`,
                    data: { test: true, index: i }
                };
                taskIds.push(orchestrator.queueTask(task));
            }

            test.details.queuedTasks = taskIds.length;
            test.details.queueSizeBefore = orchestrator.executionQueue.length;

            // Trigger processing
            await orchestrator.processQueue();

            // Wait a bit for processing
            await new Promise(resolve => setTimeout(resolve, 1000));

            test.details.queueSizeAfter = orchestrator.executionQueue.length;

            // Queue should be processed (empty or smaller)
            if (orchestrator.executionQueue.length >= taskIds.length) {
                test.issue = 'Queue not being processed - tasks remain in queue';
                return test;
            }

            test.passed = true;

        } catch (error) {
            test.issue = `Queue processing test failed: ${error.message}`;
        }

        return test;
    }

    /**
     * Test 4: Verify data persistence
     */
    async verifyDataPersistence() {
        const test = {
            name: 'Data Persistence',
            passed: false,
            issue: null,
            details: {}
        };

        const fs = require('fs').promises;
        const path = require('path');

        try {
            const dataDir = path.join(process.cwd(), 'data');
            const learningDir = path.join(dataDir, 'learning');
            const metricsDir = path.join(dataDir, 'metrics');

            // Check directories exist
            const dirsExist = await Promise.all([
                fs.access(dataDir).then(() => true).catch(() => false),
                fs.access(learningDir).then(() => true).catch(() => false),
                fs.access(metricsDir).then(() => true).catch(() => false)
            ]);

            test.details.directories = {
                data: dirsExist[0],
                learning: dirsExist[1],
                metrics: dirsExist[2]
            };

            if (!dirsExist.every(exists => exists)) {
                test.issue = 'Required data directories do not exist';
                return test;
            }

            // Try to write and read test data
            const testFile = path.join(learningDir, 'qa_test.json');
            const testData = { test: true, timestamp: Date.now() };
            
            await fs.writeFile(testFile, JSON.stringify(testData));
            const readData = JSON.parse(await fs.readFile(testFile, 'utf8'));
            
            if (readData.test !== true) {
                test.issue = 'Data persistence write/read verification failed';
                return test;
            }

            // Clean up test file
            await fs.unlink(testFile);

            test.passed = true;

        } catch (error) {
            test.issue = `Data persistence test failed: ${error.message}`;
        }

        return test;
    }

    /**
     * Test 5: Verify WebSocket broadcasting
     */
    async verifyWebSocketBroadcasting(orchestrator) {
        const test = {
            name: 'WebSocket Broadcasting',
            passed: false,
            issue: null,
            details: {}
        };

        try {
            // Check if orchestrator is an EventEmitter
            if (!orchestrator.emit || !orchestrator.on) {
                test.issue = 'Orchestrator is not an EventEmitter';
                return test;
            }

            // Set up listener for events
            let eventsReceived = [];
            const eventTypes = ['task_started', 'task_completed', 'task_failed'];
            
            eventTypes.forEach(eventType => {
                orchestrator.once(eventType, (data) => {
                    eventsReceived.push({ type: eventType, data });
                });
            });

            // Trigger a task that should emit events
            const testTask = {
                type: 'payment_processing',
                description: 'QA WebSocket Test',
                data: { amount: 50 }
            };

            orchestrator.queueTask(testTask);
            
            // Wait for events
            await new Promise(resolve => setTimeout(resolve, 2000));

            test.details.eventsReceived = eventsReceived.length;
            test.details.events = eventsReceived;

            if (eventsReceived.length === 0) {
                test.issue = 'No events emitted during task processing';
                return test;
            }

            test.passed = true;

        } catch (error) {
            test.issue = `WebSocket broadcasting test failed: ${error.message}`;
        }

        return test;
    }

    /**
     * Wait for task completion with timeout
     */
    async waitForTaskCompletion(orchestrator, taskId, timeout = 5000) {
        return new Promise((resolve) => {
            let executed = false;
            let result = null;

            const checkInterval = setInterval(() => {
                // Check if task was processed
                if (orchestrator.metrics.totalExecutions > 0) {
                    executed = true;
                    clearInterval(checkInterval);
                    resolve({ executed: true, result });
                }
            }, 100);

            // Timeout
            setTimeout(() => {
                clearInterval(checkInterval);
                resolve({ executed, result });
            }, timeout);
        });
    }

    /**
     * Generate QA report
     */
    generateReport(results) {
        console.log('\n' + '='.repeat(60));
        console.log('📋 QA VERIFICATION REPORT');
        console.log('='.repeat(60));
        console.log(`Timestamp: ${results.timestamp}`);
        console.log(`Overall Status: ${results.passed ? '✅ PASSED' : '❌ FAILED'}`);
        console.log(`Pass Rate: ${results.passRate}% (${results.passedCount}/${results.totalTests})`);
        
        console.log('\nTest Results:');
        console.log('-'.repeat(60));
        
        results.tests.forEach(test => {
            const status = test.passed ? '✅' : '❌';
            console.log(`${status} ${test.name}`);
            if (test.issue) {
                console.log(`   Issue: ${test.issue}`);
            }
            if (test.details && Object.keys(test.details).length > 0) {
                console.log(`   Details: ${JSON.stringify(test.details, null, 2).split('\n').join('\n   ')}`);
            }
        });

        if (results.criticalIssues.length > 0) {
            console.log('\n⚠️  CRITICAL ISSUES:');
            console.log('-'.repeat(60));
            results.criticalIssues.forEach((issue, i) => {
                console.log(`${i + 1}. ${issue}`);
            });
        }

        console.log('\n' + '='.repeat(60));
        
        if (!results.passed) {
            console.log('\n🚨 SYSTEM NOT READY FOR PRODUCTION');
            console.log('Fix the critical issues above before proceeding.\n');
        } else {
            console.log('\n✅ SYSTEM VERIFIED AND WORKING\n');
        }
    }
}

module.exports = QAAgent;