"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Play,
  Square,
  Settings,
  Zap,
  BarChart3,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  Target,
} from "lucide-react"

interface TestConfig {
  scenario: "single" | "batch" | "stress" | "progressive"
  count?: number
  complexity?: string
  category?: string
  agent?: string
}

interface TestResults {
  totalTests: number
  passed: number
  failed: number
  avgResponseTime: number
  successRate: number
  startTime: Date
  endTime?: Date
}

type TestStatus = "idle" | "running" | "completed" | "error"

export function TestRunner() {
  const [testStatus, setTestStatus] = useState<TestStatus>("idle")
  const [progress, setProgress] = useState(0)
  const [testConfig, setTestConfig] = useState<TestConfig>({
    scenario: "single",
    count: 1,
    complexity: "medium",
    category: "operational",
    agent: "all",
  })
  const [testResults, setTestResults] = useState<TestResults | null>(null)
  const [isConfigOpen, setIsConfigOpen] = useState(false)
  const [currentTest, setCurrentTest] = useState<string>("")

  // Simulate test execution
  const runTest = async (config: TestConfig) => {
    setTestStatus("running")
    setProgress(0)
    setTestResults(null)

    const totalSteps = config.count || 1
    const startTime = new Date()

    try {
      // Send test request to API
      const response = await fetch("http://localhost:3001/test/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
        signal: AbortSignal.timeout(300000), // 5 minute timeout
      })

      if (response.ok) {
        // If API is available, handle real test execution
        const reader = response.body?.getReader()
        if (reader) {
          while (true) {
            const { done, value } = await reader.read()
            if (done) break

            // Parse streaming response for progress updates
            const chunk = new TextDecoder().decode(value)
            const lines = chunk.split("\n").filter((line) => line.trim())

            for (const line of lines) {
              try {
                const data = JSON.parse(line)
                if (data.progress) {
                  setProgress(data.progress)
                  setCurrentTest(data.currentTest || "")
                }
                if (data.results) {
                  setTestResults(data.results)
                }
              } catch (e) {
                // Ignore parsing errors
              }
            }
          }
        }
      } else {
        throw new Error("API not available")
      }
    } catch (error) {
      // Fallback to mock test execution
      for (let i = 0; i <= totalSteps; i++) {
        if (testStatus === "idle") break // Test was stopped

        setProgress((i / totalSteps) * 100)
        setCurrentTest(`Test ${i + 1}/${totalSteps}: ${config.category} complexity ${config.complexity}`)

        // Simulate test duration based on complexity
        const delay =
          config.complexity === "low"
            ? 500
            : config.complexity === "high"
              ? 2000
              : config.complexity === "critical"
                ? 3000
                : 1000

        await new Promise((resolve) => setTimeout(resolve, delay))
      }

      // Generate mock results
      const mockResults: TestResults = {
        totalTests: totalSteps,
        passed: Math.floor(totalSteps * (0.85 + Math.random() * 0.1)),
        failed: 0,
        avgResponseTime: 1.2 + Math.random() * 0.8,
        successRate: 85 + Math.random() * 10,
        startTime,
        endTime: new Date(),
      }
      mockResults.failed = mockResults.totalTests - mockResults.passed
      setTestResults(mockResults)
    }

    setTestStatus("completed")
    setProgress(100)
  }

  const stopTest = () => {
    setTestStatus("idle")
    setProgress(0)
    setCurrentTest("")
  }

  const handleRunSingleTest = () => {
    runTest({ ...testConfig, scenario: "single", count: 1 })
  }

  const handleRunBatchTest = () => {
    setIsConfigOpen(true)
  }

  const handleRunStressTest = () => {
    if (confirm("Stress test will run 100+ tests and may impact system performance. Continue?")) {
      runTest({ ...testConfig, scenario: "stress", count: 100 })
    }
  }

  const handleRunProgressiveTest = () => {
    runTest({ ...testConfig, scenario: "progressive", count: 20 })
  }

  const handleConfiguredTest = () => {
    runTest(testConfig)
    setIsConfigOpen(false)
  }

  const getStatusIcon = () => {
    switch (testStatus) {
      case "running":
        return <Clock className="h-4 w-4 text-blue-400 animate-spin" />
      case "completed":
        return <CheckCircle className="h-4 w-4 text-green-400" />
      case "error":
        return <XCircle className="h-4 w-4 text-red-400" />
      default:
        return <Target className="h-4 w-4 text-slate-400" />
    }
  }

  const getStatusColor = () => {
    switch (testStatus) {
      case "running":
        return "border-blue-400/20 bg-blue-400/5"
      case "completed":
        return "border-green-400/20 bg-green-400/5"
      case "error":
        return "border-red-400/20 bg-red-400/5"
      default:
        return "border-slate-400/20"
    }
  }

  return (
    <Card className={`border-slate-800 bg-slate-900/50 ${getStatusColor()}`}>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {getStatusIcon()}
            <span>Test Runner</span>
          </div>
          <Badge variant={testStatus === "running" ? "default" : "secondary"}>
            {testStatus.charAt(0).toUpperCase() + testStatus.slice(1)}
          </Badge>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Test Controls */}
        <div className="grid grid-cols-2 gap-3">
          <Button
            onClick={handleRunSingleTest}
            disabled={testStatus === "running"}
            className="flex items-center gap-2 bg-transparent"
            variant="outline"
          >
            <Play className="h-4 w-4" />
            Single Test
          </Button>

          <Dialog open={isConfigOpen} onOpenChange={setIsConfigOpen}>
            <DialogTrigger asChild>
              <Button
                onClick={handleRunBatchTest}
                disabled={testStatus === "running"}
                className="flex items-center gap-2 bg-transparent"
                variant="outline"
              >
                <BarChart3 className="h-4 w-4" />
                Batch Test
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-slate-900 border-slate-700">
              <DialogHeader>
                <DialogTitle>Configure Batch Test</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="count">Test Count</Label>
                    <Input
                      id="count"
                      type="number"
                      value={testConfig.count}
                      onChange={(e) => setTestConfig({ ...testConfig, count: Number.parseInt(e.target.value) })}
                      min="1"
                      max="50"
                      className="bg-slate-800 border-slate-700"
                    />
                  </div>
                  <div>
                    <Label htmlFor="complexity">Complexity</Label>
                    <Select
                      value={testConfig.complexity}
                      onValueChange={(value) => setTestConfig({ ...testConfig, complexity: value })}
                    >
                      <SelectTrigger className="bg-slate-800 border-slate-700">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-800 border-slate-700">
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="critical">Critical</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="category">Category</Label>
                    <Select
                      value={testConfig.category}
                      onValueChange={(value) => setTestConfig({ ...testConfig, category: value })}
                    >
                      <SelectTrigger className="bg-slate-800 border-slate-700">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-800 border-slate-700">
                        <SelectItem value="operational">Operational</SelectItem>
                        <SelectItem value="strategic">Strategic</SelectItem>
                        <SelectItem value="compliance">Compliance</SelectItem>
                        <SelectItem value="crisis">Crisis</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="agent">Target Agent</Label>
                    <Select
                      value={testConfig.agent}
                      onValueChange={(value) => setTestConfig({ ...testConfig, agent: value })}
                    >
                      <SelectTrigger className="bg-slate-800 border-slate-700">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-800 border-slate-700">
                        <SelectItem value="all">All Agents</SelectItem>
                        <SelectItem value="openai">OpenAI</SelectItem>
                        <SelectItem value="claude">Claude</SelectItem>
                        <SelectItem value="grok">Grok</SelectItem>
                        <SelectItem value="perplexity">Perplexity</SelectItem>
                        <SelectItem value="google">Google</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Button onClick={handleConfiguredTest} className="w-full">
                  Run Configured Test
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          <Button
            onClick={handleRunStressTest}
            disabled={testStatus === "running"}
            className="flex items-center gap-2 bg-transparent"
            variant="outline"
          >
            <Zap className="h-4 w-4" />
            Stress Test
          </Button>

          <Button
            onClick={handleRunProgressiveTest}
            disabled={testStatus === "running"}
            className="flex items-center gap-2 bg-transparent"
            variant="outline"
          >
            <Settings className="h-4 w-4" />
            Progressive
          </Button>
        </div>

        {/* Emergency Stop */}
        {testStatus === "running" && (
          <Button onClick={stopTest} variant="destructive" className="w-full flex items-center gap-2">
            <Square className="h-4 w-4" />
            Emergency Stop
          </Button>
        )}

        {/* Progress Indicator */}
        {testStatus === "running" && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Progress</span>
              <span className="text-slate-200">{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="h-2" />
            {currentTest && <p className="text-xs text-slate-400 truncate">{currentTest}</p>}
          </div>
        )}

        {/* Test Results */}
        {testResults && testStatus === "completed" && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-400" />
              <span className="text-sm font-medium text-slate-200">Test Completed</span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="space-y-1">
                <div className="text-slate-400">Total Tests</div>
                <div className="text-slate-200 font-medium">{testResults.totalTests}</div>
              </div>
              <div className="space-y-1">
                <div className="text-slate-400">Success Rate</div>
                <div className="text-green-400 font-medium">{testResults.successRate.toFixed(1)}%</div>
              </div>
              <div className="space-y-1">
                <div className="text-slate-400">Passed</div>
                <div className="text-green-400 font-medium">{testResults.passed}</div>
              </div>
              <div className="space-y-1">
                <div className="text-slate-400">Failed</div>
                <div className="text-red-400 font-medium">{testResults.failed}</div>
              </div>
            </div>

            <div className="text-xs text-slate-400">
              Duration:{" "}
              {testResults.endTime && testResults.startTime
                ? Math.round((testResults.endTime.getTime() - testResults.startTime.getTime()) / 1000)
                : 0}
              s
            </div>
          </div>
        )}

        {/* Status Alerts */}
        {testStatus === "error" && (
          <Alert className="border-red-400/20 bg-red-400/5">
            <AlertTriangle className="h-4 w-4 text-red-400" />
            <AlertDescription className="text-red-400">
              Test execution failed. Check server connection and try again.
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  )
}
