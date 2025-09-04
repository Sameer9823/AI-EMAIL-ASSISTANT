"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Mail,
  Inbox,
  Send,
  Archive,
  Settings,
  BarChart3,
  Bot,
  Filter,
  Clock,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Zap,
  TrendingUp,
} from "lucide-react"
import { cn } from "@/lib/utils"

const navigationItems = [
  { icon: Inbox, label: "Dashboard", count: 24, active: true, id: "dashboard" },
  { icon: Mail, label: "All Emails", count: 156, id: "emails" },
  { icon: AlertTriangle, label: "Urgent", count: 8, urgent: true, id: "urgent" },
  { icon: Clock, label: "Pending", count: 12, id: "pending" },
  { icon: Send, label: "Sent", count: 89, id: "sent" },
  { icon: Archive, label: "Archived", count: 234, id: "archived" },
]

const aiFeatures = [
  { icon: Bot, label: "AI Responses", gradient: "gradient-primary", id: "responses" },
  { icon: BarChart3, label: "Analytics", gradient: "gradient-accent", id: "analytics" },
  { icon: Filter, label: "Smart Filter", gradient: "gradient-secondary", id: "filter" },
  { icon: Sparkles, label: "Auto-Categorize", gradient: "gradient-primary", id: "categorize" },
  { icon: Zap, label: "Quick Actions", gradient: "gradient-secondary", id: "actions" },
  { icon: TrendingUp, label: "Insights", gradient: "gradient-accent", id: "insights" },
]

interface SidebarProps {
  activeView?: string
  onViewChange?: (view: string) => void
}

export function Sidebar({ activeView = "dashboard", onViewChange }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false)

  const handleNavClick = (id: string) => {
    onViewChange?.(id)
  }

  return (
    <div
      className={cn(
        "glass-effect border-r border-gray-800 transition-all duration-500 ease-in-out relative overflow-hidden bg-black/50 h-screen flex flex-col",
        collapsed ? "w-16" : "w-72",
      )}
    >
      {/* Fixed header section */}
      <div className="relative z-10 p-4 flex-shrink-0">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl flex items-center justify-center glow-primary hover-glow">
            <Mail className="w-5 h-5 text-white" />
          </div>
          {!collapsed && (
            <div className="flex-1">
              <h1 className="font-bold text-lg text-white bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                AI Email Assistant
              </h1>
              <p className="text-xs text-gray-400">Smart Support Management</p>
            </div>
          )}
          <Button variant="ghost" size="sm" onClick={() => setCollapsed(!collapsed)} className="w-8 h-8 p-0 hover-glow">
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </Button>
        </div>
      </div>

      {/* Scrollable navigation section */}
      <div className="relative z-10 px-4 flex-1 overflow-y-auto scrollbar-thin scrollbar-track-gray-800 scrollbar-thumb-gray-600 hover:scrollbar-thumb-gray-500">
        <nav className="space-y-3 pb-4">
          <div className="mb-6">
            {!collapsed && (
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                <Mail className="w-3 h-3" />
                Email Management
              </h3>
            )}
            <div className="space-y-1">
              {navigationItems.map((item) => (
                <Button
                  key={item.label}
                  variant={activeView === item.id ? "secondary" : "ghost"}
                  onClick={() => handleNavClick(item.id)}
                  className={cn(
                    "w-full justify-start gap-3 h-11 transition-all duration-300 hover-glow",
                    collapsed && "justify-center px-2",
                    activeView === item.id && "bg-muted/50",
                    item.urgent && activeView !== item.id && "border border-red-500/30 hover:border-red-500/50",
                  )}
                >
                  <item.icon className="w-4 h-4" />
                  {!collapsed && (
                    <>
                      <span className="flex-1 text-left font-medium">{item.label}</span>
                      <Badge
                        variant={item.urgent ? "destructive" : activeView === item.id ? "secondary" : "outline"}
                        className={cn(
                          "text-xs font-semibold",
                          item.urgent && "pulse-glow",
                          activeView === item.id && "bg-white/20 text-white border-white/30",
                        )}
                      >
                        {item.count}
                      </Badge>
                    </>
                  )}
                </Button>
              ))}
            </div>
          </div>

          <div>
            {!collapsed && (
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                <Sparkles className="w-3 h-3" />
                AI Features
              </h3>
            )}
            <div className="space-y-1">
              {aiFeatures.map((item, index) => (
                <Button
                  key={item.label}
                  variant="ghost"
                  onClick={() => handleNavClick(item.id)}
                  className={cn(
                    "w-full justify-start gap-3 h-11 transition-all duration-300 hover-glow group",
                    collapsed && "justify-center px-2",
                    activeView === item.id && "bg-muted/50",
                  )}
                >
                  <div
                    className={cn(
                      "w-8 h-8 rounded-lg flex items-center justify-center",
                      item.gradient,
                      "group-hover:glow-primary",
                      activeView === item.id && "glow-primary",
                    )}
                  >
                    <item.icon className="w-4 h-4 text-white" />
                  </div>
                  {!collapsed && (
                    <span
                      className={cn(
                        "flex-1 text-left font-medium group-hover:text-blue-400 transition-colors",
                        activeView === item.id && "text-blue-400",
                      )}
                    >
                      {item.label}
                    </span>
                  )}
                </Button>
              ))}
            </div>
          </div>
        </nav>
      </div>

      {/* Fixed footer section */}
      <div className="relative z-10 p-4 flex-shrink-0 border-t border-gray-800/50">
        <Button
          variant="ghost"
          className={cn("w-full justify-start gap-3 h-11 hover-glow group", collapsed && "justify-center px-2")}
          onClick={() => handleNavClick("settings")}
        >
          <div className="w-8 h-8 rounded-lg gradient-secondary flex items-center justify-center group-hover:glow-secondary">
            <Settings className="w-4 h-4 text-white" />
          </div>
          {!collapsed && (
            <span className="flex-1 text-left font-medium group-hover:text-cyan-400 transition-colors">Settings</span>
          )}
        </Button>
      </div>
    </div>
  )
}
