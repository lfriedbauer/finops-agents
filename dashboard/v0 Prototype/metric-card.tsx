import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, TrendingDown, Minus } from "lucide-react"

interface MetricCardProps {
  label: string
  value: string | number
  change: number
  trend: "up" | "down" | "stable"
  category: "success" | "warning" | "danger"
  unit?: string
}

export function MetricCard({ label, value, change, trend, category, unit }: MetricCardProps) {
  const getCategoryColors = () => {
    switch (category) {
      case "success":
        return "text-green-400 border-green-400/20 bg-green-400/5"
      case "warning":
        return "text-amber-400 border-amber-400/20 bg-amber-400/5"
      case "danger":
        return "text-red-400 border-red-400/20 bg-red-400/5"
      default:
        return "text-blue-400 border-blue-400/20 bg-blue-400/5"
    }
  }

  const getTrendIcon = () => {
    switch (trend) {
      case "up":
        return <TrendingUp className="h-4 w-4" />
      case "down":
        return <TrendingDown className="h-4 w-4" />
      case "stable":
        return <Minus className="h-4 w-4" />
    }
  }

  const getTrendColor = () => {
    if (category === "danger") {
      // For danger metrics, up is bad, down is good
      return trend === "up" ? "text-red-400" : trend === "down" ? "text-green-400" : "text-slate-400"
    } else {
      // For success/warning metrics, up is good, down is bad
      return trend === "up" ? "text-green-400" : trend === "down" ? "text-red-400" : "text-slate-400"
    }
  }

  return (
    <Card className={`border-slate-800 bg-slate-900/50 ${getCategoryColors()}`}>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-slate-300">{label}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold text-slate-100">
              {typeof value === "number" ? value.toLocaleString() : value}
            </span>
            {unit && <span className="text-sm text-slate-400">{unit}</span>}
          </div>

          <div className={`flex items-center gap-1 ${getTrendColor()}`}>
            {getTrendIcon()}
            <span className="text-sm font-medium">
              {change > 0 ? "+" : ""}
              {change}%
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
