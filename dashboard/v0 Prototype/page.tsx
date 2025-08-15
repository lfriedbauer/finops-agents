"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MetricCard } from "@/components/metric-card"
import { LLMStatusCard } from "@/components/llm-status-card"
import { PerformanceChart } from "@/components/performance-chart"
import { TestRunner } from "@/components/test-runner"
import { DataExport } from "@/components/data-export"
import { Activity, Server, Wifi, WifiOff } from "lucide-react"

interface ServerStatus {
  port: number
  name: string
  online: boolean
  lastCheck: Date
}

interface MetricData {
  label: string
  value: string | number
  change: number
  trend: "up" | "down" | "stable"
  category: "success" | "warning" | "danger"
  unit?: string
}

interface LLMStatus {
  name: "OpenAI" | "Claude" | "Grok" | "Perplexity" | "Google"
  online: boolean
  metrics: {
    responseRate: number
    avgTime: number
    consensusRate: number
    confidence: number
  }
  lastResponse: string
}

export default function FinOpsDashboard() {
  const [serverStatus, setServerStatus] = useState<ServerStatus[]>([
    { port: 3001, name: "Multi-LLM Validator", online: false, lastCheck: new Date() },
    { port: 8080, name: "Agent Server", online: false, lastCheck: new Date() },
  ])
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date())
  const [metrics, setMetrics] = useState<MetricData[]>([
    { label: "Overall Success Rate", value: "94.2", change: 2.1, trend: "up", category: "success", unit: "%" },
    { label: "LLM Consensus Rate", value: "87.5", change: -1.3, trend: "down", category: "warning", unit: "%" },
    { label: "Hallucination Rate", value: "2.8", change: -0.5, trend: "down", category: "danger", unit: "%" },
    { label: "Avg Response Time", value: "1.24", change: 0.12, trend: "up", category: "warning", unit: "s" },
    { label: "Tests Completed Today", value: 1247, change: 15.2, trend: "up", category: "success" },
    { label: "Active Agents Count", value: 8, change: 0, trend: "stable", category: "success" },
  ])

  const [llmStatus, setLLMStatus] = useState<LLMStatus[]>([
    {
      name: "OpenAI",
      online: true,
      metrics: { responseRate: 96.5, avgTime: 1.2, consensusRate: 89.3, confidence: 94.1 },
      lastResponse:
        "Based on the financial data provided, I recommend optimizing operational expenses by 12% through strategic vendor consolidation and process automation.",
    },
    {
      name: "Claude",
      online: true,
      metrics: { responseRate: 94.2, avgTime: 1.8, consensusRate: 91.7, confidence: 92.8 },
      lastResponse:
        "The quarterly budget analysis reveals potential cost savings in infrastructure spending. Consider implementing a phased approach to cloud migration.",
    },
    {
      name: "Grok",
      online: false,
      metrics: { responseRate: 0, avgTime: 0, consensusRate: 0, confidence: 0 },
      lastResponse: "",
    },
    {
      name: "Perplexity",
      online: true,
      metrics: { responseRate: 88.7, avgTime: 2.1, consensusRate: 85.4, confidence: 87.9 },
      lastResponse:
        "Market analysis indicates a 15% increase in operational efficiency through AI-driven financial forecasting and automated reporting systems.",
    },
    {
      name: "Google",
      online: true,
      metrics: { responseRate: 92.1, avgTime: 1.5, consensusRate: 88.2, confidence: 90.5 },
      lastResponse:
        "Financial risk assessment shows moderate exposure in current portfolio. Diversification strategy recommended for Q2 implementation.",
    },
  ])

  const fetchLLMStatus = async () => {
    try {
      const response = await fetch("http://localhost:3001/health", {
        signal: AbortSignal.timeout(2000),
      })

      if (response.ok) {
        const data = await response.json()
        // Transform API data to LLM status format
        if (data.llms) {
          setLLMStatus(data.llms)

          // Save to localStorage
          localStorage.setItem(
            "finops_llm_status",
            JSON.stringify({
              llms: data.llms,
              lastUpdate: Date.now(),
            }),
          )
        }
      }
    } catch (error) {
      // Fallback to localStorage or keep current mock data
      const stored = localStorage.getItem("finops_llm_status")
      if (stored) {
        const { llms } = JSON.parse(stored)
        setLLMStatus(llms)
      }
    }
  }

  // Fetch metrics from API or localStorage
  const fetchMetrics = async () => {
    try {
      // Try to fetch from API first
      const response = await fetch("http://localhost:3001/metrics", {
        signal: AbortSignal.timeout(2000),
      })

      if (response.ok) {
        const data = await response.json()
        // Transform API data to metrics format
        const updatedMetrics = [
          {
            label: "Overall Success Rate",
            value: data.successRate || "94.2",
            change: data.successRateChange || 2.1,
            trend: data.successRateChange > 0 ? "up" : data.successRateChange < 0 ? "down" : "stable",
            category: "success",
            unit: "%",
          },
          {
            label: "LLM Consensus Rate",
            value: data.consensusRate || "87.5",
            change: data.consensusRateChange || -1.3,
            trend: data.consensusRateChange > 0 ? "up" : data.consensusRateChange < 0 ? "down" : "stable",
            category: "warning",
            unit: "%",
          },
          {
            label: "Hallucination Rate",
            value: data.hallucinationRate || "2.8",
            change: data.hallucinationRateChange || -0.5,
            trend: data.hallucinationRateChange > 0 ? "up" : data.hallucinationRateChange < 0 ? "down" : "stable",
            category: "danger",
            unit: "%",
          },
          {
            label: "Avg Response Time",
            value: data.avgResponseTime || "1.24",
            change: data.avgResponseTimeChange || 0.12,
            trend: data.avgResponseTimeChange > 0 ? "up" : data.avgResponseTimeChange < 0 ? "down" : "stable",
            category: "warning",
            unit: "s",
          },
          {
            label: "Tests Completed Today",
            value: data.testsToday || 1247,
            change: data.testsTodayChange || 15.2,
            trend: data.testsTodayChange > 0 ? "up" : data.testsTodayChange < 0 ? "down" : "stable",
            category: "success",
          },
          {
            label: "Active Agents Count",
            value: data.activeAgents || 8,
            change: data.activeAgentsChange || 0,
            trend: data.activeAgentsChange > 0 ? "up" : data.activeAgentsChange < 0 ? "down" : "stable",
            category: "success",
          },
        ]
        setMetrics(updatedMetrics)

        // Save to localStorage for offline access
        localStorage.setItem(
          "finops_metrics",
          JSON.stringify({
            metrics: updatedMetrics,
            lastUpdate: Date.now(),
          }),
        )
      }
    } catch (error) {
      // Fallback to localStorage or keep current mock data
      const stored = localStorage.getItem("finops_metrics")
      if (stored) {
        const { metrics: storedMetrics } = JSON.parse(stored)
        setMetrics(storedMetrics)
      }
    }
  }

  // Check server connectivity
  const checkServerStatus = async () => {
    const updatedStatus = await Promise.all(
      serverStatus.map(async (server) => {
        try {
          const response = await fetch(`http://localhost:${server.port}/health`, {
            method: "GET",
            signal: AbortSignal.timeout(2000),
          })
          return {
            ...server,
            online: response.ok,
            lastCheck: new Date(),
          }
        } catch {
          return {
            ...server,
            online: false,
            lastCheck: new Date(),
          }
        }
      }),
    )
    setServerStatus(updatedStatus)
    setLastUpdate(new Date())
  }

  // Poll server status, metrics, and LLM status every 5 seconds
  useEffect(() => {
    checkServerStatus()
    fetchMetrics()
    fetchLLMStatus()
    const interval = setInterval(() => {
      checkServerStatus()
      fetchMetrics()
      fetchLLMStatus()
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  const allServersOnline = serverStatus.every((server) => server.online)
  const anyServerOnline = serverStatus.some((server) => server.online)

  const handleViewLLMDetails = (llmName: string) => {
    // TODO: Implement detailed view modal or navigation
    console.log(`Viewing details for ${llmName}`)
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Activity className="h-6 w-6 text-blue-400" />
              <h1 className="text-xl font-semibold">FinOps Agent Performance Dashboard</h1>
            </div>

            {/* System Status Indicator */}
            <div className="flex items-center gap-2">
              <div
                className={`h-2 w-2 rounded-full ${
                  allServersOnline
                    ? "bg-green-400 animate-pulse"
                    : anyServerOnline
                      ? "bg-yellow-400 animate-pulse"
                      : "bg-red-400"
                }`}
              />
              <span className="text-sm text-slate-400">
                {allServersOnline ? "All Systems Online" : anyServerOnline ? "Partial Connection" : "Systems Offline"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Connection Status */}
            <div className="flex items-center gap-2">
              {serverStatus.map((server) => (
                <div key={server.port} className="flex items-center gap-1">
                  {server.online ? (
                    <Wifi className="h-4 w-4 text-green-400" />
                  ) : (
                    <WifiOff className="h-4 w-4 text-red-400" />
                  )}
                  <span className="text-xs text-slate-400">:{server.port}</span>
                </div>
              ))}
            </div>

            {/* Last Update */}
            <div className="text-sm text-slate-400">Last update: {lastUpdate.toLocaleTimeString()}</div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                checkServerStatus()
                fetchMetrics()
                fetchLLMStatus()
              }}
              className="border-slate-700 hover:bg-slate-800 bg-transparent"
            >
              Refresh
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 border-r border-slate-800 bg-slate-900/30 p-4">
          <nav className="space-y-2">
            <Button variant="ghost" className="w-full justify-start text-slate-300 hover:bg-slate-800">
              <Activity className="mr-2 h-4 w-4" />
              Overview
            </Button>
            <Button variant="ghost" className="w-full justify-start text-slate-300 hover:bg-slate-800">
              <Server className="mr-2 h-4 w-4" />
              LLM Monitor
            </Button>
            <Button variant="ghost" className="w-full justify-start text-slate-300 hover:bg-slate-800">
              <Activity className="mr-2 h-4 w-4" />
              Performance
            </Button>
            <Button variant="ghost" className="w-full justify-start text-slate-300 hover:bg-slate-800">
              <Activity className="mr-2 h-4 w-4" />
              Test Runner
            </Button>
          </nav>
        </aside>

        {/* Main Dashboard Area */}
        <main className="flex-1 p-6">
          {/* Connection Status Cards */}
          <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            {serverStatus.map((server) => (
              <Card key={server.port} className="border-slate-800 bg-slate-900/50">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center justify-between text-sm">
                    <span>{server.name}</span>
                    <Badge
                      variant={server.online ? "default" : "destructive"}
                      className={server.online ? "bg-green-600" : ""}
                    >
                      {server.online ? "Online" : "Offline"}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between text-sm text-slate-400">
                    <span>Port: {server.port}</span>
                    <span>Last check: {server.lastCheck.toLocaleTimeString()}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Metrics Overview Cards */}
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-slate-200 mb-4">Performance Metrics</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {metrics.map((metric, index) => (
                <MetricCard
                  key={index}
                  label={metric.label}
                  value={metric.value}
                  change={metric.change}
                  trend={metric.trend}
                  category={metric.category}
                  unit={metric.unit}
                />
              ))}
            </div>
          </div>

          {/* LLM Validation Monitor */}
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-slate-200 mb-4">LLM Validation Monitor</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
              {llmStatus.map((llm) => (
                <LLMStatusCard
                  key={llm.name}
                  name={llm.name}
                  online={llm.online}
                  metrics={llm.metrics}
                  lastResponse={llm.lastResponse}
                  onViewDetails={() => handleViewLLMDetails(llm.name)}
                />
              ))}
            </div>
          </div>

          {/* Performance Chart Section */}
          <div className="mb-6">
            <PerformanceChart />
          </div>

          {/* Test Runner and Data Export Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <TestRunner />
            <DataExport />
          </div>
        </main>
      </div>
    </div>
  )
}
