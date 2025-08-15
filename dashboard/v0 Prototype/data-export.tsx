"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Download, Database, FileText, Table, CheckCircle, AlertCircle, Trash2, RefreshCw } from "lucide-react"

interface ExportConfig {
  format: "json" | "csv"
  dateRange: "1h" | "24h" | "7d" | "30d" | "all"
  includeMetrics: boolean
  includeLLMStatus: boolean
  includeChartData: boolean
  includeTestResults: boolean
}

interface StorageInfo {
  totalSize: string
  lastCleared: Date | null
  itemCount: number
}

export function DataExport() {
  const [exportConfig, setExportConfig] = useState<ExportConfig>({
    format: "json",
    dateRange: "24h",
    includeMetrics: true,
    includeLLMStatus: true,
    includeChartData: true,
    includeTestResults: true,
  })
  const [isExporting, setIsExporting] = useState(false)
  const [lastExport, setLastExport] = useState<Date | null>(null)
  const [storageInfo, setStorageInfo] = useState<StorageInfo>({
    totalSize: "0 KB",
    lastCleared: null,
    itemCount: 0,
  })

  // Calculate localStorage usage
  const calculateStorageInfo = (): StorageInfo => {
    let totalSize = 0
    let itemCount = 0
    let lastCleared = null

    for (const key in localStorage) {
      if (key.startsWith("finops_")) {
        const item = localStorage.getItem(key)
        if (item) {
          totalSize += item.length
          itemCount++

          try {
            const data = JSON.parse(item)
            if (data.lastUpdate && key === "finops_storage_cleared") {
              lastCleared = new Date(data.lastUpdate)
            }
          } catch (e) {
            // Ignore parsing errors
          }
        }
      }
    }

    return {
      totalSize: formatBytes(totalSize),
      lastCleared,
      itemCount,
    }
  }

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return "0 B"
    const k = 1024
    const sizes = ["B", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  // Collect all dashboard data
  const collectAllData = () => {
    const data: any = {
      exportInfo: {
        timestamp: new Date().toISOString(),
        dateRange: exportConfig.dateRange,
        version: "1.0.0",
      },
    }

    if (exportConfig.includeMetrics) {
      const metricsData = localStorage.getItem("finops_metrics")
      if (metricsData) {
        data.metrics = JSON.parse(metricsData)
      }
    }

    if (exportConfig.includeLLMStatus) {
      const llmData = localStorage.getItem("finops_llm_status")
      if (llmData) {
        data.llmStatus = JSON.parse(llmData)
      }
    }

    if (exportConfig.includeChartData) {
      const chartData = localStorage.getItem("finops_chart_data")
      if (chartData) {
        data.chartData = JSON.parse(chartData)
      }
    }

    if (exportConfig.includeTestResults) {
      const testData = localStorage.getItem("finops_test_results")
      if (testData) {
        data.testResults = JSON.parse(testData)
      }
    }

    // Add historical data if available
    const historyData = localStorage.getItem("finops_history")
    if (historyData) {
      data.history = JSON.parse(historyData)
    }

    return data
  }

  // Convert data to CSV format
  const convertToCSV = (data: any): string => {
    const csvRows: string[] = []

    // Add header
    csvRows.push("Category,Timestamp,Key,Value,Unit,Change,Trend")

    // Process metrics
    if (data.metrics?.metrics) {
      data.metrics.metrics.forEach((metric: any) => {
        csvRows.push(
          `Metrics,${data.exportInfo.timestamp},"${metric.label}",${metric.value},"${metric.unit || ""}",${metric.change},"${metric.trend}"`,
        )
      })
    }

    // Process LLM status
    if (data.llmStatus?.llms) {
      data.llmStatus.llms.forEach((llm: any) => {
        csvRows.push(`LLM Status,${data.exportInfo.timestamp},"${llm.name} - Online",${llm.online},"","",""`)
        csvRows.push(
          `LLM Status,${data.exportInfo.timestamp},"${llm.name} - Response Rate",${llm.metrics.responseRate},"%","",""`,
        )
        csvRows.push(
          `LLM Status,${data.exportInfo.timestamp},"${llm.name} - Avg Time",${llm.metrics.avgTime},"s","",""`,
        )
      })
    }

    // Process chart data
    if (data.chartData?.timeline) {
      data.chartData.timeline.forEach((point: any) => {
        csvRows.push(
          `Chart Data,${point.timestamp || data.exportInfo.timestamp},"Success Rate",${point.successRate},"%","",""`,
        )
        csvRows.push(
          `Chart Data,${point.timestamp || data.exportInfo.timestamp},"Consensus Rate",${point.consensusRate},"%","",""`,
        )
        csvRows.push(
          `Chart Data,${point.timestamp || data.exportInfo.timestamp},"Response Time",${point.responseTime},"s","",""`,
        )
      })
    }

    return csvRows.join("\n")
  }

  // Handle export
  const handleExport = async () => {
    setIsExporting(true)

    try {
      const data = collectAllData()
      let content: string
      let mimeType: string
      let fileExtension: string

      if (exportConfig.format === "json") {
        content = JSON.stringify(data, null, 2)
        mimeType = "application/json"
        fileExtension = "json"
      } else {
        content = convertToCSV(data)
        mimeType = "text/csv"
        fileExtension = "csv"
      }

      // Create and download file
      const blob = new Blob([content], { type: mimeType })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `finops-report-${new Date().toISOString().split("T")[0]}.${fileExtension}`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)

      setLastExport(new Date())
    } catch (error) {
      console.error("Export failed:", error)
    } finally {
      setIsExporting(false)
    }
  }

  // Clear localStorage data
  const handleClearData = () => {
    if (confirm("Are you sure you want to clear all stored data? This action cannot be undone.")) {
      const keysToRemove = []
      for (const key in localStorage) {
        if (key.startsWith("finops_")) {
          keysToRemove.push(key)
        }
      }

      keysToRemove.forEach((key) => localStorage.removeItem(key))

      // Mark when data was cleared
      localStorage.setItem(
        "finops_storage_cleared",
        JSON.stringify({
          lastUpdate: Date.now(),
        }),
      )

      setStorageInfo(calculateStorageInfo())
    }
  }

  // Refresh storage info
  const handleRefreshStorage = () => {
    setStorageInfo(calculateStorageInfo())
  }

  // Initialize storage info on component mount
  useState(() => {
    setStorageInfo(calculateStorageInfo())
  })

  return (
    <Card className="border-slate-800 bg-slate-900/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Database className="h-5 w-5" />
          Data Management & Export
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Export Configuration */}
        <div className="space-y-4">
          <h3 className="text-sm font-medium text-slate-200">Export Configuration</h3>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs text-slate-400">Format</label>
              <Select
                value={exportConfig.format}
                onValueChange={(value: "json" | "csv") => setExportConfig({ ...exportConfig, format: value })}
              >
                <SelectTrigger className="bg-slate-800 border-slate-700">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  <SelectItem value="json">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4" />
                      JSON
                    </div>
                  </SelectItem>
                  <SelectItem value="csv">
                    <div className="flex items-center gap-2">
                      <Table className="h-4 w-4" />
                      CSV
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-xs text-slate-400">Date Range</label>
              <Select
                value={exportConfig.dateRange}
                onValueChange={(value: "1h" | "24h" | "7d" | "30d" | "all") =>
                  setExportConfig({ ...exportConfig, dateRange: value })
                }
              >
                <SelectTrigger className="bg-slate-800 border-slate-700">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  <SelectItem value="1h">Last Hour</SelectItem>
                  <SelectItem value="24h">Last 24 Hours</SelectItem>
                  <SelectItem value="7d">Last 7 Days</SelectItem>
                  <SelectItem value="30d">Last 30 Days</SelectItem>
                  <SelectItem value="all">All Data</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Data Selection */}
          <div className="space-y-3">
            <label className="text-xs text-slate-400">Include Data Types</label>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="metrics"
                  checked={exportConfig.includeMetrics}
                  onCheckedChange={(checked) => setExportConfig({ ...exportConfig, includeMetrics: !!checked })}
                />
                <label htmlFor="metrics" className="text-sm text-slate-300">
                  Performance Metrics
                </label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="llm"
                  checked={exportConfig.includeLLMStatus}
                  onCheckedChange={(checked) => setExportConfig({ ...exportConfig, includeLLMStatus: !!checked })}
                />
                <label htmlFor="llm" className="text-sm text-slate-300">
                  LLM Status
                </label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="chart"
                  checked={exportConfig.includeChartData}
                  onCheckedChange={(checked) => setExportConfig({ ...exportConfig, includeChartData: !!checked })}
                />
                <label htmlFor="chart" className="text-sm text-slate-300">
                  Chart Data
                </label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="tests"
                  checked={exportConfig.includeTestResults}
                  onCheckedChange={(checked) => setExportConfig({ ...exportConfig, includeTestResults: !!checked })}
                />
                <label htmlFor="tests" className="text-sm text-slate-300">
                  Test Results
                </label>
              </div>
            </div>
          </div>

          {/* Export Button */}
          <Button onClick={handleExport} disabled={isExporting} className="w-full flex items-center gap-2">
            {isExporting ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            {isExporting ? "Exporting..." : "Export Data"}
          </Button>

          {lastExport && (
            <Alert className="border-green-400/20 bg-green-400/5">
              <CheckCircle className="h-4 w-4 text-green-400" />
              <AlertDescription className="text-green-400">Last export: {lastExport.toLocaleString()}</AlertDescription>
            </Alert>
          )}
        </div>

        {/* Storage Management */}
        <div className="space-y-4 border-t border-slate-700 pt-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-slate-200">Local Storage</h3>
            <Button variant="ghost" size="sm" onClick={handleRefreshStorage}>
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>

          <div className="grid grid-cols-3 gap-4 text-sm">
            <div className="space-y-1">
              <div className="text-slate-400">Storage Used</div>
              <div className="text-slate-200 font-medium">{storageInfo.totalSize}</div>
            </div>
            <div className="space-y-1">
              <div className="text-slate-400">Items Stored</div>
              <div className="text-slate-200 font-medium">{storageInfo.itemCount}</div>
            </div>
            <div className="space-y-1">
              <div className="text-slate-400">Last Cleared</div>
              <div className="text-slate-200 font-medium">
                {storageInfo.lastCleared ? storageInfo.lastCleared.toLocaleDateString() : "Never"}
              </div>
            </div>
          </div>

          <Button onClick={handleClearData} variant="destructive" size="sm" className="w-full flex items-center gap-2">
            <Trash2 className="h-4 w-4" />
            Clear All Data
          </Button>

          <Alert className="border-amber-400/20 bg-amber-400/5">
            <AlertCircle className="h-4 w-4 text-amber-400" />
            <AlertDescription className="text-amber-400 text-xs">
              Data is stored locally in your browser. Clearing browser data will remove all stored information.
            </AlertDescription>
          </Alert>
        </div>

        {/* Quick Actions */}
        <div className="space-y-3 border-t border-slate-700 pt-4">
          <h3 className="text-sm font-medium text-slate-200">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setExportConfig({ ...exportConfig, format: "json", dateRange: "24h" })
                handleExport()
              }}
              className="text-xs bg-transparent"
            >
              Export 24h JSON
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setExportConfig({ ...exportConfig, format: "csv", dateRange: "7d" })
                handleExport()
              }}
              className="text-xs bg-transparent"
            >
              Export 7d CSV
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
