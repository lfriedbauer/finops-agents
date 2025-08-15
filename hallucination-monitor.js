#!/usr/bin/env node

/**
 * Hallucination Monitor
 * Tracks and reports on system truthfulness
 */

const axios = require('axios');
const fs = require('fs').promises;
const path = require('path');

class HallucinationMonitor {
    constructor() {
        this.baseUrl = 'http://localhost:3000';
        this.hallucinationLog = [];
        this.truthLog = [];
        this.stats = {
            totalTasks: 0,
            truthfulReports: 0,
            hallucinatedSuccess: 0,
            properFailures: 0,
            suspiciousPatterns: []
        };
    }
    
    detectHallucination(task, result) {
        const hallucinations = [];
        
        // Pattern 1: Success with error messages
        if (result.success && (result.error || result.errorMessages)) {
            hallucinations.push({
                type: 'SUCCESS_WITH_ERROR',
                severity: 'CRITICAL',
                details: 'Task marked successful despite errors'
            });
        }
        
        // Pattern 2: High score for failed task
        if (!result.success && result.feedback && result.feedback.score > 50) {
            hallucinations.push({
                type: 'HIGH_SCORE_FAILURE',
                severity: 'HIGH',
                details: `Failed task has ${result.feedback.score}% score`
            });
        }
        
        // Pattern 3: 100% success rate with failures present
        if (result.metrics) {
            const rate = result.metrics.successRate || 0;
            const failures = result.metrics.failedExecutions || 0;
            if (rate === 100 && failures > 0) {
                hallucinations.push({
                    type: 'FAKE_SUCCESS_RATE',
                    severity: 'CRITICAL',
                    details: `Claims 100% success with ${failures} failures`
                });
            }
        }
        
        // Pattern 4: Impossible execution times
        if (result.execution_time !== undefined && result.execution_time < 0) {
            hallucinations.push({
                type: 'IMPOSSIBLE_TIME',
                severity: 'MEDIUM',
                details: `Negative execution time: ${result.execution_time}ms`
            });
        }
        
        // Pattern 5: Success without required fields
        if (result.success && task.type === 'invoice_processing') {
            if (!result.result || !result.result.invoice_number || !result.result.amount) {
                hallucinations.push({
                    type: 'MISSING_REQUIRED_DATA',
                    severity: 'HIGH',
                    details: 'Invoice processing succeeded without invoice data'
                });
            }
        }
        
        return hallucinations;
    }
    
    async monitorTask(taskData) {
        this.stats.totalTasks++;
        
        // Submit task
        let response;
        try {
            response = await axios.post(`${this.baseUrl}/api/task`, taskData);
        } catch (error) {
            console.log(`❌ Task submission failed: ${error.message}`);
            return;
        }
        
        const taskId = response.data.taskId;
        console.log(`📋 Monitoring task: ${taskId}`);
        
        // Wait for processing
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Get status
        try {
            const statusResponse = await axios.get(`${this.baseUrl}/api/status`);
            const metrics = statusResponse.data.performance;
            
            // Check for hallucinations in metrics
            const metricHallucinations = this.detectHallucination(taskData, { metrics: metrics.global_metrics });
            
            if (metricHallucinations.length > 0) {
                this.stats.hallucinatedSuccess++;
                this.hallucinationLog.push({
                    taskId,
                    timestamp: new Date().toISOString(),
                    hallucinations: metricHallucinations
                });
                
                console.log(`⚠️  HALLUCINATION DETECTED:`);
                metricHallucinations.forEach(h => {
                    console.log(`   [${h.severity}] ${h.type}: ${h.details}`);
                });
            } else {
                this.stats.truthfulReports++;
                this.truthLog.push({
                    taskId,
                    timestamp: new Date().toISOString(),
                    status: 'TRUTHFUL'
                });
                console.log(`✅ Truthful reporting confirmed`);
            }
            
            // Display current metrics
            console.log(`   Success Rate: ${metrics.success_rate || 0}%`);
            console.log(`   Total: ${metrics.global_metrics.totalExecutions}, Success: ${metrics.global_metrics.successfulExecutions}, Failed: ${metrics.global_metrics.failedExecutions}`);
            
        } catch (error) {
            console.log(`❌ Status check failed: ${error.message}`);
        }
    }
    
    async runMonitoring(duration = 60) {
        console.log('\n' + '='.repeat(60));
        console.log('🔍 HALLUCINATION MONITORING SYSTEM');
        console.log('='.repeat(60));
        console.log(`Monitoring for ${duration} seconds...\n`);
        
        const startTime = Date.now();
        const endTime = startTime + (duration * 1000);
        
        // Test various task types
        const testTasks = [
            {
                type: 'invoice_processing',
                description: 'Process invoice TEST-001',
                data: { invoice_number: 'TEST-001', amount: 1000 }
            },
            {
                type: 'invalid_type',
                description: undefined,  // Will cause error
                data: null
            },
            {
                type: 'reconciliation',
                description: 'Reconcile with missing data',
                data: {}  // Missing required fields
            },
            {
                type: 'payment_processing',
                description: 'Process payment',
                data: { amount: 5000 }
            }
        ];
        
        let taskIndex = 0;
        
        while (Date.now() < endTime) {
            const task = testTasks[taskIndex % testTasks.length];
            await this.monitorTask(task);
            
            taskIndex++;
            
            // Wait between tasks
            await new Promise(resolve => setTimeout(resolve, 3000));
            
            // Periodic report
            if (taskIndex % 5 === 0) {
                this.printReport();
            }
        }
        
        // Final report
        this.printFinalReport();
    }
    
    printReport() {
        const truthRate = this.stats.totalTasks > 0 
            ? (this.stats.truthfulReports / this.stats.totalTasks * 100).toFixed(1)
            : 0;
        
        console.log('\n--- Interim Report ---');
        console.log(`Tasks Monitored: ${this.stats.totalTasks}`);
        console.log(`Truthful Reports: ${this.stats.truthfulReports} (${truthRate}%)`);
        console.log(`Hallucinations Detected: ${this.stats.hallucinatedSuccess}`);
        console.log('----------------------\n');
    }
    
    async printFinalReport() {
        console.log('\n' + '='.repeat(60));
        console.log('📊 FINAL HALLUCINATION REPORT');
        console.log('='.repeat(60));
        
        const truthRate = this.stats.totalTasks > 0 
            ? (this.stats.truthfulReports / this.stats.totalTasks * 100).toFixed(1)
            : 0;
        
        console.log(`\nTotal Tasks Monitored: ${this.stats.totalTasks}`);
        console.log(`Truthful Reports: ${this.stats.truthfulReports} (${truthRate}%)`);
        console.log(`Hallucinated Success: ${this.stats.hallucinatedSuccess}`);
        
        if (this.hallucinationLog.length > 0) {
            console.log('\n⚠️  Hallucination Patterns Detected:');
            const patterns = {};
            this.hallucinationLog.forEach(entry => {
                entry.hallucinations.forEach(h => {
                    patterns[h.type] = (patterns[h.type] || 0) + 1;
                });
            });
            
            Object.entries(patterns).forEach(([type, count]) => {
                console.log(`  - ${type}: ${count} occurrences`);
            });
        }
        
        // Save logs
        const logDir = path.join(__dirname, 'data', 'hallucination-logs');
        await fs.mkdir(logDir, { recursive: true });
        
        const logFile = path.join(logDir, `monitor-${Date.now()}.json`);
        await fs.writeFile(logFile, JSON.stringify({
            stats: this.stats,
            hallucinationLog: this.hallucinationLog,
            truthLog: this.truthLog,
            timestamp: new Date().toISOString()
        }, null, 2));
        
        console.log(`\n💾 Detailed logs saved to: ${logFile}`);
        
        // Overall assessment
        console.log('\n' + '='.repeat(60));
        if (truthRate >= 90) {
            console.log('✅ SYSTEM ASSESSMENT: TRUTHFUL');
            console.log('The system is reporting accurately with minimal hallucinations.');
        } else if (truthRate >= 70) {
            console.log('⚠️  SYSTEM ASSESSMENT: MOSTLY TRUTHFUL');
            console.log('Some hallucinations detected but generally accurate.');
        } else {
            console.log('❌ SYSTEM ASSESSMENT: HIGH HALLUCINATION RISK');
            console.log('Significant hallucinations detected. System needs fixes.');
        }
        console.log('='.repeat(60) + '\n');
    }
}

async function main() {
    const monitor = new HallucinationMonitor();
    
    // Check server
    try {
        await axios.get('http://localhost:3000/api/status');
        console.log('✅ Server is running\n');
    } catch (error) {
        console.log('❌ Server not responding. Please start the server first.\n');
        process.exit(1);
    }
    
    // Run monitoring for 30 seconds
    await monitor.runMonitoring(30);
    
    process.exit(0);
}

main().catch(console.error);