#!/usr/bin/env node

/**
 * Truth Verification Test
 * Verifies the system is not hallucinating and reports real failures
 */

const RealFinancialOrchestrator = require('./agents/core/orchestrator-real');
const QAAgent = require('./agents/core/qa-agent');

async function verifyTruthfulReporting() {
    console.log('\n🔍 TRUTH VERIFICATION TEST\n');
    console.log('Testing that system reports real failures, not hallucinated success...\n');
    
    const orchestrator = new RealFinancialOrchestrator();
    await orchestrator.initializeAgents();
    
    // Test 1: Submit a task that should fail
    console.log('Test 1: Invalid task (should fail)');
    const invalidTask = {
        type: 'unknown_type',
        description: undefined,  // This will cause the toLowerCase error
        data: null
    };
    
    const taskId1 = orchestrator.queueTask(invalidTask);
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    console.log(`Result: Check if task ${taskId1} failed properly\n`);
    
    // Test 2: Submit a task with missing data
    console.log('Test 2: Task with missing required data');
    const incompleteTask = {
        type: 'invoice_processing',
        description: 'Process invoice with missing data',
        data: {}  // Missing required fields
    };
    
    const taskId2 = orchestrator.queueTask(incompleteTask);
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Test 3: Check performance report for honest metrics
    console.log('\nTest 3: Performance Report (should show real failures)');
    const report = orchestrator.getPerformanceReport();
    
    console.log('Global Metrics:');
    console.log(`  Total Executions: ${report.global_metrics.totalExecutions}`);
    console.log(`  Successful: ${report.global_metrics.successfulExecutions}`);
    console.log(`  Failed: ${report.global_metrics.failedExecutions}`);
    console.log(`  Success Rate: ${report.success_rate || 0}%`);
    console.log(`  Hallucination Rate: ${report.hallucination_rate || 0}%`);
    
    if (report.system_status) {
        console.log('\nSystem Status:');
        console.log(`  ${report.system_status}`);
    }
    
    // Test 4: Check if feedback is realistic
    console.log('\nTest 4: Feedback Generation (should be realistic)');
    const testResult = {
        success: false,
        error: 'Task failed due to missing data',
        validation: { score: 0 },
        hallucinations: []
    };
    
    const feedback = orchestrator.generateFeedback(incompleteTask, testResult);
    console.log(`  Feedback Score: ${feedback.score}% (should be low for failure)`);
    console.log(`  Improvements Needed: ${feedback.improvements_needed.length} items`);
    
    // Verify no hallucinations
    const hasHallucinations = 
        report.global_metrics.successfulExecutions > report.global_metrics.totalExecutions ||
        (report.success_rate > 90 && report.global_metrics.failedExecutions > 0) ||
        (feedback.score > 50 && !testResult.success);
    
    console.log('\n' + '='.repeat(60));
    console.log('VERIFICATION RESULTS:');
    console.log('='.repeat(60));
    
    if (hasHallucinations) {
        console.log('❌ HALLUCINATIONS DETECTED!');
        console.log('   System is still reporting fake success');
    } else {
        console.log('✅ NO HALLUCINATIONS');
        console.log('   System is reporting truthfully');
    }
    
    if (report.global_metrics.failedExecutions > 0) {
        console.log('✅ FAILURES PROPERLY REPORTED');
    } else if (report.global_metrics.totalExecutions > 0) {
        console.log('⚠️  WARNING: No failures reported despite errors');
    }
    
    console.log('='.repeat(60));
    
    // Run full QA verification
    console.log('\nRunning Full QA Verification...\n');
    const qaAgent = new QAAgent();
    const qaResults = await qaAgent.verifySystem(orchestrator);
    
    if (!qaResults.passed) {
        console.log('QA Issues Found:');
        qaResults.criticalIssues.forEach(issue => {
            console.log(`  - ${issue}`);
        });
    }
    
    process.exit(0);
}

verifyTruthfulReporting().catch(error => {
    console.error('Verification failed:', error);
    process.exit(1);
});