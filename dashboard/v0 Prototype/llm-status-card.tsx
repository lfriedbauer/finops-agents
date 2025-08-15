"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Brain, Clock, Target, TrendingUp, Eye } from "lucide-react"

interface LLMStatusProps {
  name: "OpenAI" | "Claude" | "Grok" | "Perplexity" | "Google"
  online: boolean
  metrics: {
    responseRate: number
    avgTime: number
    consensusRate: number
    confidence: number
  }
  lastResponse: string
  onViewDetails: () => void
}

export function LLMStatusCard({ name, online, metrics, lastResponse, onViewDetails }: LLMStatusProps) {
  const getStatusColor = () => {
    if (!online) return "bg-red-500"
    if (metrics.responseRate >= 95) return "bg-green-500"
    if (metrics.responseRate >= 80) return "bg-yellow-500"
    return "bg-red-500"
  }

  const getStatusText = () => {
    if (!online) return "Offline"
    if (metrics.responseRate >= 95) return "Excellent"
    if (metrics.responseRate >= 80) return "Good"
    return "Poor"
  }

  const getBrandColor = () => {
    switch (name) {
      case "OpenAI":
        return "text-green-400 border-green-400/20"
      case "Claude":
        return "text-orange-400 border-orange-400/20"
      case "Grok":
        return "text-blue-400 border-blue-400/20"
      case "Perplexity":
        return "text-purple-400 border-purple-400/20"
      case "Google":
        return "text-red-400 border-red-400/20"
      default:
        return "text-slate-400 border-slate-400/20"
    }
  }

  return (
    <Card
      className={`border-slate-800 bg-slate-900/50 hover:bg-slate-900/70 transition-colors cursor-pointer ${getBrandColor()}`}
    >
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Brain className="h-4 w-4" />
            <span className="text-sm font-medium">{name}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className={`h-2 w-2 rounded-full ${getStatusColor()}`} />
            <Badge variant={online ? "default" : "destructive"} className={`text-xs ${online ? "bg-slate-700" : ""}`}>
              {getStatusText()}
            </Badge>
          </div>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-3">
        {online ? (
          <>
            {/* Metrics Grid */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="space-y-1">
                <div className="flex items-center gap-1 text-slate-400">
                  <Target className="h-3 w-3" />
                  <span>Response Rate</span>
                </div>
                <div className="flex items-center gap-2">
                  <Progress value={metrics.responseRate} className="flex-1 h-1" />
                  <span className="text-slate-200 font-medium">{metrics.responseRate}%</span>
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-1 text-slate-400">
                  <Clock className="h-3 w-3" />
                  <span>Avg Time</span>
                </div>
                <div className="text-slate-200 font-medium">{metrics.avgTime}s</div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-1 text-slate-400">
                  <TrendingUp className="h-3 w-3" />
                  <span>Consensus</span>
                </div>
                <div className="flex items-center gap-2">
                  <Progress value={metrics.consensusRate} className="flex-1 h-1" />
                  <span className="text-slate-200 font-medium">{metrics.consensusRate}%</span>
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-1 text-slate-400">
                  <Brain className="h-3 w-3" />
                  <span>Confidence</span>
                </div>
                <div className="text-slate-200 font-medium">{metrics.confidence}%</div>
              </div>
            </div>

            {/* Last Response Preview */}
            <div className="space-y-2">
              <div className="text-xs text-slate-400">Last Response:</div>
              <div className="text-xs text-slate-300 bg-slate-800/50 p-2 rounded border border-slate-700">
                {lastResponse.length > 80 ? `${lastResponse.substring(0, 80)}...` : lastResponse}
              </div>
            </div>

            {/* View Details Button */}
            <Button variant="ghost" size="sm" onClick={onViewDetails} className="w-full text-xs hover:bg-slate-800">
              <Eye className="h-3 w-3 mr-1" />
              View Details
            </Button>
          </>
        ) : (
          <div className="text-center py-4">
            <div className="text-slate-400 text-sm">LLM is currently offline</div>
            <div className="text-xs text-slate-500 mt-1">Check connection and try again</div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
