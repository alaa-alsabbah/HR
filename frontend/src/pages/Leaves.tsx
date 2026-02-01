import { useEffect, useState } from 'react'
import { Plus, Calendar, CheckCircle, XCircle, Clock, Trash2, FileText } from 'lucide-react'
import axios from 'axios'
import { format, parseISO } from 'date-fns'

interface Employee {
  id: string
  name: string
}

interface Leave {
  id: string
  employeeId: string
  type: 'vacation' | 'sick' | 'personal' | 'other'
  startDate: string
  endDate: string
  reason: string
  status: 'pending' | 'approved' | 'rejected'
  createdAt: string
  employee?: Employee
}

const leaveTypes = [
  { value: 'vacation', label: 'Vacation', gradient: 'from-blue-500 to-cyan-500', bg: 'from-blue-50 to-cyan-50' },
  { value: 'sick', label: 'Sick Leave', gradient: 'from-red-500 to-rose-500', bg: 'from-red-50 to-rose-50' },
  { value: 'personal', label: 'Personal', gradient: 'from-purple-500 to-pink-500', bg: 'from-purple-50 to-pink-50' },
  { value: 'other', label: 'Other', gradient: 'from-gray-500 to-slate-500', bg: 'from-gray-50 to-slate-50' }
]

export default function Leaves() {
  const [leaves, setLeaves] = useState<Leave[]>([])
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingLeave, setEditingLeave] = useState<Leave | null>(null)
  const [formData, setFormData] = useState({
    employeeId: '',
    type: 'vacation' as Leave['type'],
    startDate: '',
    endDate: '',
    reason: ''
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [leavesRes, employeesRes] = await Promise.all([
        axios.get('/api/leaves'),
        axios.get('/api/employees')
      ])
      setEmployees(employeesRes.data)
      
      const leavesData = leavesRes.data.map((leave: Leave) => ({
        ...leave,
        employee: employeesRes.data.find((e: Employee) => e.id === leave.employeeId)
      }))
      setLeaves(leavesData.sort((a: Leave, b: Leave) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ))
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (new Date(formData.startDate) > new Date(formData.endDate)) {
      alert('End date must be after start date')
      return
    }

    try {
      if (editingLeave) {
        await axios.put(`/api/leaves/${editingLeave.id}`, formData)
      } else {
        await axios.post('/api/leaves', formData)
      }
      setShowModal(false)
      setEditingLeave(null)
      setFormData({
        employeeId: '',
        type: 'vacation',
        startDate: '',
        endDate: '',
        reason: ''
      })
      fetchData()
    } catch (error) {
      console.error('Error saving leave:', error)
      alert('Error saving leave. Please try again.')
    }
  }

  const handleStatusChange = async (id: string, status: 'approved' | 'rejected') => {
    try {
      await axios.put(`/api/leaves/${id}`, { status })
      fetchData()
    } catch (error) {
      console.error('Error updating leave status:', error)
      alert('Error updating leave status. Please try again.')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this leave request?')) return
    try {
      await axios.delete(`/api/leaves/${id}`)
      fetchData()
    } catch (error) {
      console.error('Error deleting leave:', error)
      alert('Error deleting leave. Please try again.')
    }
  }

  const openAddModal = () => {
    setEditingLeave(null)
    setFormData({
      employeeId: '',
      type: 'vacation',
      startDate: '',
      endDate: '',
      reason: ''
    })
    setShowModal(true)
  }

  const getStatusBadge = (status: Leave['status']) => {
    const styles = {
      pending: { bg: 'from-yellow-500 to-orange-500', text: 'text-yellow-700', iconBg: 'bg-yellow-100' },
      approved: { bg: 'from-green-500 to-emerald-500', text: 'text-green-700', iconBg: 'bg-green-100' },
      rejected: { bg: 'from-red-500 to-rose-500', text: 'text-red-700', iconBg: 'bg-red-100' }
    }
    const icons = {
      pending: Clock,
      approved: CheckCircle,
      rejected: XCircle
    }
    const style = styles[status]
    const Icon = icons[status]
    return (
      <span className={`inline-flex items-center space-x-2 px-4 py-1.5 rounded-full text-sm font-semibold bg-gradient-to-r ${style.bg} text-white shadow-md`}>
        <Icon className="w-4 h-4" />
        <span className="capitalize">{status}</span>
      </span>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
        </div>
      </div>
    )
  }

  const pendingLeaves = leaves.filter(l => l.status === 'pending')
  const approvedLeaves = leaves.filter(l => l.status === 'approved')
  const rejectedLeaves = leaves.filter(l => l.status === 'rejected')

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 via-primary-700 to-purple-700 bg-clip-text text-transparent">
            Leave Management
          </h1>
          <p className="text-gray-600 mt-2 flex items-center space-x-2">
            <Calendar className="w-4 h-4" />
            <span>Manage employee leave requests</span>
          </p>
        </div>
        <button onClick={openAddModal} className="btn-primary flex items-center space-x-2 group">
          <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
          <span>Request Leave</span>
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="stat-card animate-slide-up">
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-xl shadow-lg">
                <Clock className="w-6 h-6 text-white" />
              </div>
            </div>
            <p className="text-sm font-medium text-gray-600 mb-1">Pending</p>
            <p className="text-4xl font-bold text-yellow-600">{pendingLeaves.length}</p>
          </div>
        </div>
        <div className="stat-card animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl shadow-lg">
                <CheckCircle className="w-6 h-6 text-white" />
              </div>
            </div>
            <p className="text-sm font-medium text-gray-600 mb-1">Approved</p>
            <p className="text-4xl font-bold text-green-600">{approvedLeaves.length}</p>
          </div>
        </div>
        <div className="stat-card animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-gradient-to-br from-red-500 to-rose-500 rounded-xl shadow-lg">
                <XCircle className="w-6 h-6 text-white" />
              </div>
            </div>
            <p className="text-sm font-medium text-gray-600 mb-1">Rejected</p>
            <p className="text-4xl font-bold text-red-600">{rejectedLeaves.length}</p>
          </div>
        </div>
      </div>

      {/* Leaves List */}
      <div className="card-gradient animate-slide-up" style={{ animationDelay: '0.3s' }}>
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-3 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl shadow-lg">
            <FileText className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">All Leave Requests</h2>
            <p className="text-sm text-gray-500">Review and manage leave applications</p>
          </div>
        </div>
        {leaves.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-6">
              <Calendar className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">No leave requests yet</h3>
            <p className="text-gray-500 mb-6">Start by creating a leave request</p>
            <button onClick={openAddModal} className="btn-primary inline-flex items-center space-x-2">
              <Plus className="w-5 h-5" />
              <span>Create First Request</span>
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {leaves.map((leave, index) => {
              const leaveType = leaveTypes.find(lt => lt.value === leave.type)
              return (
                <div 
                  key={leave.id} 
                  className="p-6 bg-gradient-to-r from-gray-50 to-white rounded-2xl border border-gray-100 hover:shadow-lg transition-all duration-300 animate-slide-up group"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-4">
                        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${leaveType?.gradient} flex items-center justify-center shadow-lg`}>
                          <Calendar className="w-6 h-6 text-white" />
                        </div>
                        <div className="flex-1">
                          <h3 className="text-xl font-bold text-gray-900 group-hover:text-primary-600 transition-colors">
                            {leave.employee?.name || 'Unknown'}
                          </h3>
                          <div className="flex items-center space-x-2 mt-1">
                            <span className={`px-3 py-1 rounded-lg text-xs font-semibold bg-gradient-to-r ${leaveType?.bg} text-gray-700 border border-gray-200`}>
                              {leaveType?.label}
                            </span>
                            {getStatusBadge(leave.status)}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                        <div className="flex items-center space-x-2 px-3 py-1.5 bg-white rounded-lg border border-gray-200">
                          <Calendar className="w-4 h-4 text-primary-600" />
                          <span className="font-medium">
                            {format(parseISO(leave.startDate), 'MMM dd')} - {format(parseISO(leave.endDate), 'MMM dd, yyyy')}
                          </span>
                        </div>
                      </div>
                      {leave.reason && (
                        <div className="mt-3 p-3 bg-white rounded-lg border border-gray-200">
                          <p className="text-sm text-gray-700">{leave.reason}</p>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center space-x-2 ml-4">
                      {leave.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleStatusChange(leave.id, 'approved')}
                            className="p-3 text-green-600 hover:bg-green-50 rounded-xl transition-all duration-200 hover:scale-110 shadow-sm hover:shadow-md"
                            title="Approve"
                          >
                            <CheckCircle className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleStatusChange(leave.id, 'rejected')}
                            className="p-3 text-red-600 hover:bg-red-50 rounded-xl transition-all duration-200 hover:scale-110 shadow-sm hover:shadow-md"
                            title="Reject"
                          >
                            <XCircle className="w-5 h-5" />
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => handleDelete(leave.id)}
                        className="p-3 text-gray-600 hover:bg-gray-100 rounded-xl transition-all duration-200 hover:scale-110 shadow-sm hover:shadow-md"
                        title="Delete"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 animate-scale-in max-h-[90vh] overflow-y-auto">
            <div className="flex items-center space-x-3 mb-6">
              <div className="p-3 bg-gradient-to-br from-primary-500 to-purple-600 rounded-xl">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  {editingLeave ? 'Edit Leave Request' : 'Request Leave'}
                </h2>
                <p className="text-sm text-gray-500">Fill in the leave details</p>
              </div>
            </div>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Employee
                </label>
                <select
                  required
                  value={formData.employeeId}
                  onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                  className="input-field"
                  disabled={!!editingLeave}
                >
                  <option value="">Select employee...</option>
                  {employees.map((employee) => (
                    <option key={employee.id} value={employee.id}>
                      {employee.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Leave Type
                </label>
                <select
                  required
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as Leave['type'] })}
                  className="input-field"
                >
                  {leaveTypes.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Start Date
                </label>
                <input
                  type="date"
                  required
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  End Date
                </label>
                <input
                  type="date"
                  required
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Reason
                </label>
                <textarea
                  required
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  className="input-field"
                  rows={4}
                  placeholder="Enter reason for leave..."
                />
              </div>
              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false)
                    setEditingLeave(null)
                  }}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary flex-1">
                  {editingLeave ? 'Update' : 'Submit'} Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
