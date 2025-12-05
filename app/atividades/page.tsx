"use client"

import { Sidebar } from "@/components/sidebar"
import { Header } from "@/components/header"
import { Card } from "@/components/ui/card"
import { useState, useEffect } from "react"
import { Heart, MessageCircle, Share2, UserPlus, GitBranch } from "lucide-react"

export default function AtividadesPage() {
  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchActivities()
  }, [])

  const fetchActivities = async () => {
    try {
      const response = await fetch("/api/activities")
      const data = await response.json()
      setActivities(data)
    } catch (error) {
      console.error("Erro ao buscar atividades:", error)
    } finally {
      setLoading(false)
    }
  }

  const getActivityIcon = (type) => {
    switch (type) {
      case "like":
        return <Heart className="w-5 h-5 text-red-500" />
      case "comment":
        return <MessageCircle className="w-5 h-5 text-blue-500" />
      case "follow":
        return <UserPlus className="w-5 h-5 text-green-500" />
      case "push":
        return <GitBranch className="w-5 h-5 text-purple-500" />
      default:
        return <Share2 className="w-5 h-5 text-foreground" />
    }
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-2xl mx-auto p-6 space-y-4">
            <h1 className="text-3xl font-bold text-foreground mb-6">Atividades</h1>

            {loading ? (
              <div className="text-center text-muted-foreground py-8">Carregando atividades...</div>
            ) : (
              activities.map((activity) => (
                <Card key={activity.id} className="p-4 bg-card border-border hover:border-primary/50 transition-all">
                  <div className="flex gap-4">
                    <div className="w-10 h-10 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center">
                      {getActivityIcon(activity.type)}
                    </div>
                    <div className="flex-1">
                      <p className="text-foreground">
                        <span className="font-bold">{activity.user}</span> {activity.action}
                      </p>
                      <p className="text-sm text-muted-foreground">{activity.timestamp}</p>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
