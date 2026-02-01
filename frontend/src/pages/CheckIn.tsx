import { useEffect, useState } from 'react'
import { Clock, LogIn, LogOut, Calendar, Activity, Zap, CheckCircle2 } from 'lucide-react'
import axios from 'axios'
import { format } from 'date-fns'

interface Employee {
  id: string
  name: string
}

interface CheckIn {
  id: string
  employeeId: string
  type: 'checkin' | 'checkout'
  timestamp: string
  employee?: Employee
}

export default function CheckIn() {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [checkIns, setCheckIns] = useState<CheckIn[]>([])
  const [selectedEmployee, setSelectedEmployee] = useState('')
  const [loading, setLoading] = useState(true)
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [employeesRes, checkInsRes] = await Promise.all([
        axios.get('/api/employees'),
        axios.get('/api/checkins')
      ])
      setEmployees(employeesRes.data)
      
      const checkInsData = checkInsRes.data.map((ci: CheckIn) => ({
        ...ci,
        employee: employeesRes.data.find((e: Employee) => e.id === ci.employeeId)
      }))
      setCheckIns(checkInsData.sort((a: CheckIn, b: CheckIn) => 
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      ))
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCheckIn = async (type: 'checkin' | 'checkout') => {
    if (!selectedEmployee) {
      alert('Please select an employee')
      return
    }

    try {
      await axios.post('/api/checkins', {
        employeeId: selectedEmployee,
        type
      })
      setSuccessMessage(`${type === 'checkin' ? 'Check-in' : 'Check-out'} recorded successfully!`)
      setTimeout(() => setSuccessMessage(''), 3000)
      setSelectedEmployee('')
      fetchData()
    } catch (error) {
      console.error('Error recording check-in:', error)
      alert('Error recording check-in. Please try again.')
    }
  }

  const getTodayCheckIns = () => {
    const today = format(new Date(), 'yyyy-MM-dd')
    return checkIns.filter(ci => ci.timestamp.startsWith(today))
  }

  const selectedEmployeeName = employees.find(e => e.id === selectedEmployee)?.name

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 via-primary-700 to-purple-700 bg-clip-text text-transparent">
          Check In / Check Out
        </h1>
        <p className="text-gray-600 mt-2 flex items-center space-x-2">
          <Clock className="w-4 h-4" />
          <span>Record employee attendance</span>
        </p>
      </div>

      {/* Success Message */}
      {successMessage && (
        <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white p-4 rounded-xl shadow-lg flex items-center space-x-3 animate-slide-up">
          <CheckCircle2 className="w-6 h-6" />
          <span className="font-semibold">{successMessage}</span>
        </div>
      )}

      {/* Check In/Out Card */}
      <div className="card-gradient animate-slide-up">
        <div className="flex items-center space-x-4 mb-8">
          <div className="p-4 bg-gradient-to-br from-primary-500 to-purple-600 rounded-2xl shadow-lg">
            <Clock className="w-8 h-8 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Record Attendance</h2>
            <p className="text-sm text-gray-500">Select an employee and record check-in or check-out</p>
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Select Employee
            </label>
            <select
              value={selectedEmployee}
              onChange={(e) => setSelectedEmployee(e.target.value)}
              className="input-field text-lg"
            >
              <option value="">Choose an employee...</option>
              {employees.map((employee) => (
                <option key={employee.id} value={employee.id}>
                  {employee.name}
                </option>
              ))}
            </select>
            {selectedEmployeeName && (
              <div className="mt-3 p-3 bg-primary-50 rounded-xl border border-primary-200">
                <p className="text-sm text-primary-700 font-medium">
                  Selected: <span className="font-bold">{selectedEmployeeName}</span>
                </p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              onClick={() => handleCheckIn('checkin')}
              disabled={!selectedEmployee}
              className="btn-success flex items-center justify-center space-x-3 group disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="p-2 bg-white/20 rounded-lg group-hover:rotate-12 transition-transform">
                <LogIn className="w-6 h-6" />
              </div>
              <span className="text-lg">Check In</span>
            </button>
            <button
              onClick={() => handleCheckIn('checkout')}
              disabled={!selectedEmployee}
              className="btn-danger flex items-center justify-center space-x-3 group disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="p-2 bg-white/20 rounded-lg group-hover:rotate-12 transition-transform">
                <LogOut className="w-6 h-6" />
              </div>
              <span className="text-lg">Check Out</span>
            </button>
          </div>
        </div>
      </div>

      {/* Today's Check-ins */}
      <div className="card-gradient animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl shadow-lg">
              <Calendar className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Today's Attendance</h2>
              <p className="text-sm text-gray-500">{format(new Date(), 'EEEE, MMMM dd, yyyy')}</p>
            </div>
          </div>
          <div className="px-4 py-2 bg-blue-100 rounded-full">
            <span className="text-sm font-bold text-blue-700">{getTodayCheckIns().length}</span>
          </div>
        </div>

        {getTodayCheckIns().length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
              <Activity className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-gray-500 font-medium">No check-ins recorded today</p>
            <p className="text-sm text-gray-400 mt-1">Start recording attendance above</p>
          </div>
        ) : (
          <div className="space-y-3">
            {getTodayCheckIns().map((checkIn, index) => (
              <div
                key={checkIn.id}
                className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-white rounded-xl hover:shadow-md transition-all duration-200 animate-slide-up"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className="flex items-center space-x-4">
                  <div className={`relative w-12 h-12 rounded-xl flex items-center justify-center shadow-lg ${
                    checkIn.type === 'checkin' 
                      ? 'bg-gradient-to-br from-green-500 to-emerald-600' 
                      : 'bg-gradient-to-br from-red-500 to-rose-600'
                  }`}>
                    {checkIn.type === 'checkin' ? (
                      <LogIn className="w-6 h-6 text-white" />
                    ) : (
                      <LogOut className="w-6 h-6 text-white" />
                    )}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">
                      {checkIn.employee?.name || 'Unknown'}
                    </p>
                    <p className="text-sm text-gray-500">
                      {format(new Date(checkIn.timestamp), 'HH:mm:ss')}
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

      {/* Recent Activity */}
      <div className="card-gradient animate-slide-up" style={{ animationDelay: '0.2s' }}>
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-3 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl shadow-lg">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Recent Activity</h2>
            <p className="text-sm text-gray-500">All check-in/out records</p>
          </div>
        </div>
        {checkIns.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
              <Activity className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-gray-500 font-medium">No check-ins recorded yet</p>
          </div>
        ) : (
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {checkIns.slice(0, 20).map((checkIn, index) => (
              <div
                key={checkIn.id}
                className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-white rounded-xl hover:shadow-md transition-all duration-200 animate-slide-up"
                style={{ animationDelay: `${index * 0.03}s` }}
              >
                <div className="flex items-center space-x-4">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    checkIn.type === 'checkin' 
                      ? 'bg-gradient-to-br from-green-500 to-emerald-600' 
                      : 'bg-gradient-to-br from-red-500 to-rose-600'
                  } shadow-md`}>
                    {checkIn.type === 'checkin' ? (
                      <LogIn className="w-5 h-5 text-white" />
                    ) : (
                      <LogOut className="w-5 h-5 text-white" />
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
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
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
    </div>
  )
}
