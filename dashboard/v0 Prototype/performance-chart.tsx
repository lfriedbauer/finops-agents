"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts"
import { ZoomIn, ZoomOut, RotateCcw, TrendingUp } from "lucide-react"

interface ChartDataPoint {
  time: string
  timestamp: number
  successRate: number
  consensusRate: number
  responseTime: number
  hour: string
}

interface CustomTooltipProps {
  active?: boolean
  payload?: any[]
  label?: string
}

const CustomTooltip = ({ active, payload, label }: CustomTooltipProps) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-800 border border-slate-700 rounded-lg p-3 shadow-lg">
        <p className="text-slate-200 font-medium mb-2">{`Time: ${label}`}</p>
        {payload.map((entry, index) => (
          <p key={index} className="text-sm" style={{ color: entry.color }}>
            {`${entry.name}: ${entry.value}${entry.name === "Response Time" ? "s" : "%"}`}
          </p>
        ))}
      </div>
    )
  }
  return null
}

export function PerformanceChart() {
  const [chartData, setChartData] = useState<ChartDataPoint[]>([])
  const [timeRange, setTimeRange] = useState<"1h" | "6h" | "24h">("24h")
  const [isZoomed, setIsZoomed] = useState(false)

  // Generate mock data for the last 24 hours
  const generateMockData = (): ChartDataPoint[] => {
    const data: ChartDataPoint[] = []
    const now = new Date()
    const hoursBack = timeRange === "1h" ? 1 : timeRange === "6h" ? 6 : 24
    const intervalMinutes = timeRange === "1h" ? 5 : timeRange === "6h" ? 30 : 60

    for (let i = hoursBack * 60; i >= 0; i -= intervalMinutes) {
      const time = new Date(now.getTime() - i * 60 * 1000)
      const hour = time.getHours()

      // Simulate realistic patterns
      const baseSuccess = 90 + Math.sin((hour / 24) * Math.PI * 2) * 5
      const baseConsensus = 85 + Math.cos((hour / 24) * Math.PI * 2) * 8
      const baseResponseTime = 1.2 + Math.sin((hour / 12) * Math.PI) * 0.3

      data.push({
        time: time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        timestamp: time.getTime(),
        hour: time.toLocaleDateString([], { month: "short", day: "numeric", hour: "2-digit" }),
        successRate: Math.max(75, Math.min(98, baseSuccess + (Math.random() - 0.5) * 6)),
        consensusRate: Math.max(70, Math.min(95, baseConsensus + (Math.random() - 0.5) * 8)),
        responseTime: Math.max(0.8, Math.min(2.5, baseResponseTime + (Math.random() - 0.5) * 0.4)),
      })
    }

    return data.reverse()
  }

  const fetchChartData = async () => {
    try {
      const response = await fetch("http://localhost:3001/metrics/timeline", {
        signal: AbortSignal.timeout(2000),
      })

      if (response.ok) {
        const data = await response.json()
        if (data.timeline) {
          setChartData(data.timeline)

          // Save to localStorage
          localStorage.setItem(
            "finops_chart_data",
            JSON.stringify({
              timeline: data.timeline,
              lastUpdate: Date.now(),
            }),
          )
        }
      } else {
        throw new Error("API not available")
      }
    } catch (error) {
      // Fallback to localStorage or generate mock data
      const stored = localStorage.getItem("finops_chart_data")
      if (stored) {
        const { timeline } = JSON.parse(stored)
        setChartData(timeline)
      } else {
        setChartData(generateMockData())
      }
    }
  }

  useEffect(() => {
    fetchChartData()
    const interval = setInterval(fetchChartData, 30000) // Update every 30 seconds
    return () => clearInterval(interval)
  }, [timeRange])

  const handleZoomIn = () => {
    setIsZoomed(true)
  }

  const handleZoomOut = () => {
    setIsZoomed(false)
  }

  const handleReset = () => {
    setIsZoomed(false)
    fetchChartData()
  }

  const getYAxisDomain = () => {
    if (isZoomed) {
      const successRates = chartData.map((d) => d.successRate)
      const consensusRates = chartData.map((d) => d.consensusRate)
      const allRates = [...successRates, ...consensusRates]
      const min = Math.min(...allRates)
      const max = Math.max(...allRates)
      const padding = (max - min) * 0.1
      return [Math.max(0, min - padding), Math.min(100, max + padding)]
    }
    return [0, 100]
  }

  const averageSuccess =
    chartData.length > 0 ? (chartData.reduce((sum, d) => sum + d.successRate, 0) / chartData.length).toFixed(1) : "0"

  const averageConsensus =
    chartData.length > 0 ? (chartData.reduce((sum, d) => sum + d.consensusRate, 0) / chartData.length).toFixed(1) : "0"

  const averageResponseTime =
    chartData.length > 0 ? (chartData.reduce((sum, d) => sum + d.responseTime, 0) / chartData.length).toFixed(2) : "0"

  return (
    <Card className="border-slate-800 bg-slate-900/50">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-slate-200 flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Performance Timeline
          </CardTitle>

          <div className="flex items-center gap-2">
            {/* Time Range Selector */}
            <div className="flex gap-1">
              {(["1h", "6h", "24h"] as const).map((range) => (
                <Button
                  key={range}
                  variant={timeRange === range ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setTimeRange(range)}
                  className="text-xs"
                >
                  {range}
                </Button>
              ))}
            </div>

            {/* Chart Controls */}
            <div className="flex gap-1">
              <Button variant="ghost" size="sm" onClick={handleZoomIn} disabled={isZoomed}>
                <ZoomIn className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={handleZoomOut} disabled={!isZoomed}>
                <ZoomOut className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={handleReset}>
                <RotateCcw className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="flex gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-400 rounded-full" />
            <span className="text-slate-400">Avg Success:</span>
            <Badge variant="secondary" className="bg-green-400/10 text-green-400">
              {averageSuccess}%
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-blue-400 rounded-full" />
            <span className="text-slate-400">Avg Consensus:</span>
            <Badge variant="secondary" className="bg-blue-400/10 text-blue-400">
              {averageConsensus}%
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-amber-400 rounded-full" />
            <span className="text-slate-400">Avg Response:</span>
            <Badge variant="secondary" className="bg-amber-400/10 text-amber-400">
              {averageResponseTime}s
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="time" stroke="#64748b" fontSize={12} interval="preserveStartEnd" />
              <YAxis
                yAxisId="percentage"
                stroke="#64748b"
                fontSize={12}
                domain={getYAxisDomain()}
                label={{ value: "Percentage (%)", angle: -90, position: "insideLeft", style: { textAnchor: "middle" } }}
              />
              <YAxis
                yAxisId="time"
                orientation="right"
                stroke="#64748b"
                fontSize={12}
                domain={[0, 3]}
                label={{ value: "Time (s)", angle: 90, position: "insideRight", style: { textAnchor: "middle" } }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend />

              {/* Reference lines for targets */}
              <ReferenceLine yAxisId="percentage" y={90} stroke="#10b981" strokeDasharray="2 2" opacity={0.5} />
              <ReferenceLine yAxisId="percentage" y={80} stroke="#f59e0b" strokeDasharray="2 2" opacity={0.5} />

              <Line
                yAxisId="percentage"
                type="monotone"
                dataKey="successRate"
                stroke="#10b981"
                strokeWidth={2}
                dot={{ fill: "#10b981", strokeWidth: 2, r: 3 }}
                activeDot={{ r: 5, stroke: "#10b981", strokeWidth: 2 }}
                name="Success Rate"
              />
              <Line
                yAxisId="percentage"
                type="monotone"
                dataKey="consensusRate"
                stroke="#3b82f6"
                strokeWidth={2}
                dot={{ fill: "#3b82f6", strokeWidth: 2, r: 3 }}
                activeDot={{ r: 5, stroke: "#3b82f6", strokeWidth: 2 }}
                name="Consensus Rate"
              />
              <Line
                yAxisId="time"
                type="monotone"
                dataKey="responseTime"
                stroke="#f59e0b"
                strokeWidth={2}
                dot={{ fill: "#f59e0b", strokeWidth: 2, r: 3 }}
                activeDot={{ r: 5, stroke: "#f59e0b", strokeWidth: 2 }}
                name="Response Time"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
