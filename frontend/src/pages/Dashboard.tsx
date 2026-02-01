import { useEffect, useState } from 'react'
import { Users, Clock, Calendar, TrendingUp, ArrowUpRight, Activity } from 'lucide-react'
import axios from 'axios'
import { format } from 'date-fns'

interface Stats {
  totalEmployees: number
  checkedInToday: number
  pendingLeaves: number
  onLeaveToday: number
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats>({
    totalEmployees: 0,
    checkedInToday: 0,
    pendingLeaves: 0,
    onLeaveToday: 0
  })
  const [recentCheckIns, setRecentCheckIns] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const [employeesRes, checkInsRes, leavesRes] = await Promise.all([
        axios.get('/api/employees'),
        axios.get('/api/checkins'),
        axios.get('/api/leaves')
      ])

      const employees = employeesRes.data
      const checkIns = checkInsRes.data
      const leaves = leavesRes.data

      const today = format(new Date(), 'yyyy-MM-dd')
      const checkedInToday = checkIns.filter((ci: any) => 
        ci.type === 'checkin' && ci.timestamp.startsWith(today)
      ).length

      const pendingLeaves = leaves.filter((l: any) => l.status === 'pending').length
      const onLeaveToday = leaves.filter((l: any) => {
        const start = new Date(l.startDate)
        const end = new Date(l.endDate)
        const todayDate = new Date()
        return l.status === 'approved' && todayDate >= start && todayDate <= end
      }).length

      setStats({
        totalEmployees: employees.length,
        checkedInToday,
        pendingLeaves,
        onLeaveToday
      })

      const recent = checkIns
        .sort((a: any, b: any) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        .slice(0, 5)
        .map((ci: any) => ({
          ...ci,
          employee: employees.find((e: any) => e.id === ci.employeeId)
        }))

      setRecentCheckIns(recent)
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const statCards = [
    {
      title: 'Total Employees',
      value: stats.totalEmployees,
      icon: Users,
      gradient: 'from-blue-500 to-cyan-500',
      bgGradient: 'from-blue-50 to-cyan-50',
      change: '+12%',
      changeType: 'positive' as const
    },
    {
      title: 'Checked In Today',
      value: stats.checkedInToday,
      icon: Clock,
      gradient: 'from-green-500 to-emerald-500',
      bgGradient: 'from-green-50 to-emerald-50',
      change: 'Active',
      changeType: 'positive' as const
    },
    {
      title: 'Pending Leaves',
      value: stats.pendingLeaves,
      icon: Calendar,
      gradient: 'from-yellow-500 to-orange-500',
      bgGradient: 'from-yellow-50 to-orange-50',
      change: 'Review',
      changeType: 'warning' as const
    },
    {
      title: 'On Leave Today',
      value: stats.onLeaveToday,
      icon: TrendingUp,
      gradient: 'from-purple-500 to-pink-500',
      bgGradient: 'from-purple-50 to-pink-50',
      change: 'Current',
      changeType: 'neutral' as const
    }
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <Activity className="w-6 h-6 text-primary-600 animate-pulse" />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 via-primary-700 to-purple-700 bg-clip-text text-transparent">
            Dashboard
          </h1>
          <p className="text-gray-600 mt-2 flex items-center space-x-2">
            <span>Welcome back! Here's what's happening today</span>
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
          </p>
        </div>
        <div className="hidden md:flex items-center space-x-2 px-4 py-2 bg-white/80 backdrop-blur-sm rounded-xl shadow-lg border border-white/20">
          <Clock className="w-4 h-4 text-primary-600" />
          <span className="text-sm font-medium text-gray-700">
            {format(new Date(), 'EEEE, MMMM dd, yyyy')}
          </span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <div 
            key={index} 
            className="stat-card animate-slide-up"
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <div className="relative z-10">
              <div className="flex items-start justify-between mb-4">
                <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.gradient} shadow-lg`}>
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
                <div className={`px-2 py-1 rounded-lg text-xs font-semibold ${
                  stat.changeType === 'positive' 
                    ? 'bg-green-100 text-green-700' 
                    : stat.changeType === 'warning'
                    ? 'bg-yellow-100 text-yellow-700'
                    : 'bg-purple-100 text-purple-700'
                }`}>
                  {stat.change}
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">{stat.title}</p>
                <p className="text-4xl font-bold text-gray-900">{stat.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Check-ins */}
        <div className="card-gradient animate-slide-up">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg">
                <Activity className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Recent Check-ins</h2>
                <p className="text-sm text-gray-500">Today's activity</p>
              </div>
            </div>
            <ArrowUpRight className="w-5 h-5 text-gray-400" />
          </div>
          {recentCheckIns.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500 font-medium">No check-ins yet</p>
              <p className="text-sm text-gray-400 mt-1">Activity will appear here</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentCheckIns.map((checkIn, index) => (
                <div
                  key={checkIn.id}
                  className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-white rounded-xl hover:shadow-md transition-all duration-200 animate-slide-up"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <div className="flex items-center space-x-4">
                    <div className={`relative w-12 h-12 rounded-xl flex items-center justify-center ${
                      checkIn.type === 'checkin' 
                        ? 'bg-gradient-to-br from-green-500 to-emerald-600' 
                        : 'bg-gradient-to-br from-red-500 to-rose-600'
                    } shadow-lg`}>
                      {checkIn.type === 'checkin' ? (
                        <Clock className="w-6 h-6 text-white" />
                      ) : (
                        <Clock className="w-6 h-6 text-white rotate-180" />
                      )}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">
                        {checkIn.employee?.name || 'Unknown'}
                      </p>
                      <p className="text-sm text-gray-500">
                        {format(new Date(checkIn.timestamp), 'MMM dd, yyyy • HH:mm')}
                      </p>
                    </div>
                  </div>
                  <span className={`px-4 py-1.5 rounded-full text-xs font-semibold shadow-sm ${
                    checkIn.type === 'checkin'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-red-100 text-red-700'
                  }`}>
                    {checkIn.type === 'checkin' ? 'Check In' : 'Check Out'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Stats */}
        <div className="card-gradient animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-br from-purple-500 to-pink-600 rounded-lg">
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Quick Stats</h2>
                <p className="text-sm text-gray-500">Overview</p>
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <div className="p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl border border-blue-100">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Attendance Rate</span>
                <span className="text-lg font-bold text-blue-700">
                  {stats.totalEmployees > 0 
                    ? Math.round((stats.checkedInToday / stats.totalEmployees) * 100) 
                    : 0}%
                </span>
              </div>
              <div className="mt-2 w-full bg-blue-200 rounded-full h-2">
                <div 
                  className="bg-gradient-to-r from-blue-500 to-cyan-500 h-2 rounded-full transition-all duration-500"
                  style={{ 
                    width: `${stats.totalEmployees > 0 ? (stats.checkedInToday / stats.totalEmployees) * 100 : 0}%` 
                  }}
                ></div>
              </div>
            </div>
            <div className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border border-purple-100">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Leave Requests</span>
                <span className="text-lg font-bold text-purple-700">{stats.pendingLeaves}</span>
              </div>
            </div>
            <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-100">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Active Today</span>
                <span className="text-lg font-bold text-green-700">{stats.checkedInToday}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
