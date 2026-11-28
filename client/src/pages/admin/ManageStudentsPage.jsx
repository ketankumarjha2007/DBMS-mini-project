import React, { useState, useEffect } from 'react';
import { Users, Search, BookOpen, Award, CheckCircle, Ticket } from 'lucide-react';
import api from '../../api/axios';

const ManageStudentsPage = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');

  useEffect(() => {
    fetchStudents();
  }, [deptFilter]);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (deptFilter) params.append('department', deptFilter);
      const res = await api.get(`/students?${params.toString()}`);
      if (res.data.success) {
        setStudents(res.data.students);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const filtered = students.filter(s => 
    s.full_name.toLowerCase().includes(search.toLowerCase()) ||
    s.usn.toLowerCase().includes(search.toLowerCase()) ||
    s.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Student Academic Directory</h1>
          <p className="text-xs text-slate-400 mt-1">Verified student participant records and academic attendance history</p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-[#6957F5]"
          >
            <option value="">All Departments</option>
            <option value="Computer Science and Engineering">CSE</option>
            <option value="Information Science and Engineering">ISE</option>
            <option value="Artificial Intelligence & Data Science">AI&DS</option>
            <option value="Electronics and Communication">ECE</option>
            <option value="Mechanical Engineering">MECH</option>
          </select>

          <div className="relative w-full sm:w-56">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search USN or Name..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-[#6957F5]"
            />
          </div>
        </div>
      </div>

      {/* Directory Table */}
      <div className="glass-panel rounded-2xl p-6 border border-slate-800 space-y-4">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px] tracking-wider">
                <th className="pb-3 font-semibold">Student USN</th>
                <th className="pb-3 font-semibold">Full Name</th>
                <th className="pb-3 font-semibold">Department</th>
                <th className="pb-3 font-semibold">Sem & Sec</th>
                <th className="pb-3 font-semibold">Contact</th>
                <th className="pb-3 font-semibold">Registrations</th>
                <th className="pb-3 font-semibold">Attended</th>
                <th className="pb-3 font-semibold">Certificates</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filtered.map(s => (
                <tr key={s.id} className="hover:bg-slate-800/30 transition">
                  <td className="py-3 font-mono font-bold text-[#8B7DFC]">{s.usn}</td>
                  <td className="py-3 font-medium text-white">{s.full_name}</td>
                  <td className="py-3 text-slate-400">{s.department}</td>
                  <td className="py-3 text-slate-300">Sem {s.semester} • {s.section}</td>
                  <td className="py-3 text-slate-400 font-mono text-[11px]">{s.phone}</td>
                  <td className="py-3 text-slate-300 font-mono font-semibold">{s.total_registrations}</td>
                  <td className="py-3 text-[#17B890] font-mono font-semibold">{s.total_attended}</td>
                  <td className="py-3 text-amber-400 font-mono font-semibold">{s.total_certificates}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default ManageStudentsPage;
