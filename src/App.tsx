import React, { useState, useEffect, useRef } from 'react';
import { 
  Plus, 
  Search, 
  User, 
  IdCard, 
  Printer, 
  Trash2, 
  Edit3, 
  Radio, 
  ShieldCheck, 
  LayoutDashboard,
  Users,
  Settings,
  X,
  Camera,
  Download,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Employee, NewEmployee } from './types';

// --- Components ---

const IDCard = ({ employee, scale = 1 }: { employee: Employee; scale?: number }) => {
  return (
    <div 
      className="relative bg-white shadow-2xl overflow-hidden border border-zinc-200"
      style={{ 
        width: `${320 * scale}px`, 
        height: `${500 * scale}px`,
        borderRadius: `${16 * scale}px`,
        transform: `scale(${scale})`,
        transformOrigin: 'top left'
      }}
    >
      {/* Header */}
      <div className="bg-zinc-900 h-24 flex flex-col items-center justify-center relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent"></div>
        </div>
        <div className="flex items-center gap-2 z-10">
          <Radio className="text-white w-6 h-6" />
          <span className="text-white font-bold tracking-widest text-sm uppercase">Freedom Radio</span>
        </div>
        <div className="text-zinc-400 text-[10px] uppercase tracking-[0.2em] mt-1 z-10 font-mono">Official Personnel</div>
      </div>

      {/* Photo Area */}
      <div className="flex flex-col items-center mt-8 px-6">
        <div className="w-32 h-32 rounded-full border-4 border-zinc-100 overflow-hidden shadow-inner bg-zinc-50 flex items-center justify-center">
          {employee.photo_url ? (
            <img 
              src={employee.photo_url} 
              alt={employee.full_name} 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          ) : (
            <User className="w-16 h-16 text-zinc-300" />
          )}
        </div>
        
        <div className="mt-6 text-center">
          <h2 className="text-xl font-bold text-zinc-900 leading-tight">{employee.full_name}</h2>
          <p className="text-sm font-medium text-emerald-600 uppercase tracking-wide mt-1">{employee.role}</p>
        </div>
      </div>

      {/* Details */}
      <div className="mt-8 px-8 space-y-4">
        <div className="flex flex-col">
          <span className="text-[10px] uppercase text-zinc-400 font-bold tracking-wider">Department</span>
          <span className="text-sm text-zinc-700 font-medium">{employee.department}</span>
        </div>
        <div className="flex justify-between items-end">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase text-zinc-400 font-bold tracking-wider">Employee ID</span>
            <span className="text-sm font-mono text-zinc-900 font-bold">{employee.employee_id}</span>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-[10px] uppercase text-zinc-400 font-bold tracking-wider">Issued</span>
            <span className="text-sm text-zinc-700">{new Date(employee.issue_date).toLocaleDateString()}</span>
          </div>
        </div>
      </div>

      {/* Footer / Security */}
      <div className="absolute bottom-0 w-full p-6 bg-zinc-50 border-t border-zinc-100">
        <div className="flex justify-between items-center">
          <div className="w-12 h-12 bg-zinc-200 rounded flex items-center justify-center overflow-hidden">
             {/* Simple QR Code Placeholder */}
             <div className="grid grid-cols-4 gap-0.5 p-1">
                {Array.from({ length: 16 }).map((_, i) => (
                  <div key={i} className={`w-2 h-2 ${Math.random() > 0.5 ? 'bg-zinc-800' : 'bg-transparent'}`} />
                ))}
             </div>
          </div>
          <div className="flex flex-col items-end">
            <ShieldCheck className="w-5 h-5 text-emerald-500 mb-1" />
            <span className="text-[8px] uppercase text-zinc-400 font-bold">Security Verified</span>
          </div>
        </div>
      </div>
      
      {/* Decorative side bar */}
      <div className="absolute top-24 left-0 w-1 h-48 bg-emerald-500"></div>
    </div>
  );
};

export default function App() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedForPreview, setSelectedForPreview] = useState<Employee | null>(null);

  const [formData, setFormData] = useState<NewEmployee>({
    employee_id: '',
    full_name: '',
    role: '',
    department: '',
    photo_url: ''
  });

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/employees');
      const data = await res.json();
      setEmployees(data);
    } catch (err) {
      setError('Failed to load employees');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingEmployee ? `/api/employees/${editingEmployee.id}` : '/api/employees';
    const method = editingEmployee ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingEmployee ? { ...formData, status: editingEmployee.status } : formData)
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Operation failed');
      }

      setIsModalOpen(false);
      setEditingEmployee(null);
      setFormData({ employee_id: '', full_name: '', role: '', department: '', photo_url: '' });
      fetchEmployees();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this employee record?')) return;
    try {
      await fetch(`/api/employees/${id}`, { method: 'DELETE' });
      fetchEmployees();
    } catch (err) {
      alert('Failed to delete employee');
    }
  };

  const handleEdit = (employee: Employee) => {
    setEditingEmployee(employee);
    setFormData({
      employee_id: employee.employee_id,
      full_name: employee.full_name,
      role: employee.role,
      department: employee.department,
      photo_url: employee.photo_url
    });
    setIsModalOpen(true);
  };

  const filteredEmployees = employees.filter(emp => 
    emp.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    emp.employee_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    emp.department.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-zinc-50 flex text-zinc-900 font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-zinc-900 text-white flex flex-col border-r border-zinc-800">
        <div className="p-6 flex items-center gap-3 border-b border-zinc-800">
          <div className="bg-emerald-500 p-2 rounded-lg">
            <Radio className="w-6 h-6 text-white" />
          </div>
          <span className="font-bold tracking-tight text-lg">Freedom Radio</span>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <button className="w-full flex items-center gap-3 px-4 py-3 bg-emerald-500/10 text-emerald-400 rounded-xl font-medium transition-all">
            <LayoutDashboard className="w-5 h-5" />
            Dashboard
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-3 text-zinc-400 hover:bg-zinc-800 hover:text-white rounded-xl font-medium transition-all">
            <Users className="w-5 h-5" />
            Employees
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-3 text-zinc-400 hover:bg-zinc-800 hover:text-white rounded-xl font-medium transition-all">
            <IdCard className="w-5 h-5" />
            ID Templates
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-3 text-zinc-400 hover:bg-zinc-800 hover:text-white rounded-xl font-medium transition-all">
            <Settings className="w-5 h-5" />
            System Settings
          </button>
        </nav>

        <div className="p-6 border-t border-zinc-800">
          <div className="flex items-center gap-3 p-3 bg-zinc-800/50 rounded-xl">
            <div className="w-8 h-8 rounded-full bg-zinc-700 flex items-center justify-center">
              <User className="w-4 h-4 text-zinc-400" />
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-bold">Admin User</span>
              <span className="text-[10px] text-zinc-500 uppercase">Super Admin</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-20 bg-white border-b border-zinc-200 px-8 flex items-center justify-between shrink-0">
          <div>
            <h1 className="text-2xl font-bold text-zinc-900">Personnel Directory</h1>
            <p className="text-sm text-zinc-500">Manage employee identities and access credentials</p>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
              <input 
                type="text" 
                placeholder="Search employees..."
                className="pl-10 pr-4 py-2 bg-zinc-100 border-none rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 transition-all w-64"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <button 
              onClick={() => {
                setEditingEmployee(null);
                setFormData({ employee_id: '', full_name: '', role: '', department: '', photo_url: '' });
                setIsModalOpen(true);
              }}
              className="flex items-center gap-2 px-5 py-2.5 bg-zinc-900 text-white rounded-xl font-bold text-sm hover:bg-zinc-800 transition-all shadow-lg shadow-zinc-200"
            >
              <Plus className="w-4 h-4" />
              Add Employee
            </button>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-auto p-8">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
            </div>
          ) : error ? (
            <div className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-xl flex items-center gap-3">
              <AlertCircle className="w-5 h-5" />
              {error}
            </div>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
              {/* Employee List Table */}
              <div className="xl:col-span-2 bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-zinc-50 border-b border-zinc-200">
                      <th className="px-6 py-4 text-[11px] uppercase tracking-wider font-bold text-zinc-400">Employee</th>
                      <th className="px-6 py-4 text-[11px] uppercase tracking-wider font-bold text-zinc-400">Department</th>
                      <th className="px-6 py-4 text-[11px] uppercase tracking-wider font-bold text-zinc-400">Status</th>
                      <th className="px-6 py-4 text-[11px] uppercase tracking-wider font-bold text-zinc-400 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {filteredEmployees.map((emp) => (
                      <tr 
                        key={emp.id} 
                        className={`hover:bg-zinc-50 transition-colors cursor-pointer ${selectedForPreview?.id === emp.id ? 'bg-emerald-50/50' : ''}`}
                        onClick={() => setSelectedForPreview(emp)}
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-zinc-100 overflow-hidden flex items-center justify-center border border-zinc-200">
                              {emp.photo_url ? (
                                <img src={emp.photo_url} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                              ) : (
                                <User className="w-5 h-5 text-zinc-400" />
                              )}
                            </div>
                            <div>
                              <div className="font-bold text-zinc-900">{emp.full_name}</div>
                              <div className="text-xs text-zinc-500 font-mono">{emp.employee_id}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-zinc-700">{emp.department}</div>
                          <div className="text-xs text-zinc-500">{emp.role}</div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide ${
                            emp.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-zinc-100 text-zinc-600'
                          }`}>
                            <div className={`w-1.5 h-1.5 rounded-full ${emp.status === 'active' ? 'bg-emerald-500' : 'bg-zinc-400'}`}></div>
                            {emp.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button 
                              onClick={(e) => { e.stopPropagation(); handleEdit(emp); }}
                              className="p-2 text-zinc-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={(e) => { e.stopPropagation(); handleDelete(emp.id); }}
                              className="p-2 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredEmployees.length === 0 && (
                      <tr>
                        <td colSpan={4} className="px-6 py-12 text-center text-zinc-500">
                          No employees found matching your search.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Preview Section */}
              <div className="flex flex-col gap-6">
                <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-bold text-zinc-900 flex items-center gap-2">
                      <IdCard className="w-5 h-5 text-emerald-500" />
                      ID Card Preview
                    </h3>
                    {selectedForPreview && (
                      <button 
                        onClick={() => window.print()}
                        className="p-2 bg-zinc-100 hover:bg-zinc-200 rounded-lg transition-all text-zinc-600"
                        title="Print ID Card"
                      >
                        <Printer className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  
                  <div className="flex justify-center bg-zinc-100 rounded-xl p-8 border-2 border-dashed border-zinc-200 min-h-[540px] items-center">
                    {selectedForPreview ? (
                      <IDCard employee={selectedForPreview} />
                    ) : (
                      <div className="text-center space-y-3">
                        <div className="w-16 h-16 bg-zinc-200 rounded-full flex items-center justify-center mx-auto">
                          <IdCard className="w-8 h-8 text-zinc-400" />
                        </div>
                        <p className="text-sm text-zinc-500 max-w-[200px]">Select an employee from the list to preview their identity card.</p>
                      </div>
                    )}
                  </div>

                  {selectedForPreview && (
                    <div className="mt-6 space-y-3">
                      <button className="w-full py-3 bg-zinc-900 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-zinc-800 transition-all">
                        <Download className="w-4 h-4" />
                        Export Digital ID
                      </button>
                      <div className="flex items-center gap-2 text-[10px] text-zinc-400 uppercase font-bold justify-center">
                        <ShieldCheck className="w-3 h-3" />
                        Encrypted Security Chips Enabled
                      </div>
                    </div>
                  )}
                </div>

                {/* Quick Stats */}
                <div className="bg-emerald-600 p-6 rounded-2xl text-white shadow-lg shadow-emerald-200">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-2 bg-white/20 rounded-lg">
                      <Users className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-widest bg-white/20 px-2 py-1 rounded">Live</span>
                  </div>
                  <div className="text-3xl font-bold mb-1">{employees.length}</div>
                  <div className="text-emerald-100 text-sm font-medium">Total Active Personnel</div>
                  <div className="mt-4 pt-4 border-t border-white/10 flex justify-between items-center text-xs">
                    <span className="text-emerald-200">System Integrity: 100%</span>
                    <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-zinc-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-8">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h2 className="text-2xl font-bold text-zinc-900">{editingEmployee ? 'Update Employee' : 'New Employee Record'}</h2>
                    <p className="text-sm text-zinc-500">Enter personnel details for identity verification</p>
                  </div>
                  <button 
                    onClick={() => setIsModalOpen(false)}
                    className="p-2 hover:bg-zinc-100 rounded-full transition-all"
                  >
                    <X className="w-6 h-6 text-zinc-400" />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Employee ID</label>
                      <input 
                        required
                        type="text" 
                        placeholder="FR-0000"
                        className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                        value={formData.employee_id}
                        onChange={(e) => setFormData({ ...formData, employee_id: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Full Name</label>
                      <input 
                        required
                        type="text" 
                        placeholder="John Doe"
                        className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                        value={formData.full_name}
                        onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Role / Title</label>
                      <input 
                        required
                        type="text" 
                        placeholder="Senior Broadcaster"
                        className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                        value={formData.role}
                        onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Department</label>
                      <select 
                        required
                        className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all appearance-none"
                        value={formData.department}
                        onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                      >
                        <option value="">Select Dept</option>
                        <option value="Broadcasting">Broadcasting</option>
                        <option value="Technical">Technical</option>
                        <option value="Journalism">Journalism</option>
                        <option value="Management">Management</option>
                        <option value="Security">Security</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Photo URL</label>
                    <div className="flex gap-3">
                      <input 
                        type="url" 
                        placeholder="https://example.com/photo.jpg"
                        className="flex-1 px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                        value={formData.photo_url}
                        onChange={(e) => setFormData({ ...formData, photo_url: e.target.value })}
                      />
                      <button type="button" className="p-3 bg-zinc-100 text-zinc-600 rounded-xl hover:bg-zinc-200 transition-all">
                        <Camera className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  <div className="pt-4">
                    <button 
                      type="submit"
                      className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-bold text-lg hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-100"
                    >
                      {editingEmployee ? 'Save Changes' : 'Generate Identity Record'}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Print Styles */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .print-container, .print-container * {
            visibility: visible;
          }
          .print-container {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            display: flex;
            justify-content: center;
            padding: 20px;
          }
          aside, header, .xl\\:col-span-2, .bg-emerald-600, .mt-6, .flex-1.overflow-auto > div:first-child {
            display: none !important;
          }
        }
      `}</style>
      
      {/* Hidden print container */}
      {selectedForPreview && (
        <div className="hidden print:block print-container">
          <IDCard employee={selectedForPreview} />
        </div>
      )}
    </div>
  );
}
