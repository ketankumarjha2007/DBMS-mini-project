import React, { useState, useEffect } from 'react';
import { Layers, Search, Filter, Mail, Award, CheckCircle2, User, Users } from 'lucide-react';
import api from '../../api/axios';

const ManageStudentsPage = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('ALL');

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const res = await api.get('/students');
      if (res.data.success) {
        setStudents(res.data.students || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const filtered = students.filter(s => {
    const matchesSearch = s.full_name?.toLowerCase().includes(search.toLowerCase()) ||
                          s.usn?.toLowerCase().includes(search.toLowerCase()) ||
                          s.email?.toLowerCase().includes(search.toLowerCase());
    const matchesDept = selectedDept === 'ALL' || s.department === selectedDept;
    return matchesSearch && matchesDept;
  });

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Student Academic Directory</h1>
          <p className="text-xs text-zinc-400 mt-1">Institutional records, USN mapping, event registrations, and attendance rates</p>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3">
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-xs focus:outline-none focus:border-zinc-500"
          >
            <option value="ALL">All Departments</option>
            <option value="Computer Science and Engineering">CSE</option>
            <option value="Information Science and Engineering">ISE</option>
            <option value="Electronics and Communication">ECE</option>
            <option value="Mechanical Engineering">MECH</option>
            <option value="Artificial Intelligence & Data Science">AI & DS</option>
          </select>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, USN, email..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-xs placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500"
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-zinc-900 rounded-2xl p-6 border border-zinc-800 space-y-4 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-800 text-zinc-400 uppercase text-[10px] tracking-wider">
                <th className="pb-3 font-semibold">USN</th>
                <th className="pb-3 font-semibold">Full Name</th>
                <th className="pb-3 font-semibold">Department</th>
                <th className="pb-3 font-semibold">Sem / Sec</th>
                <th className="pb-3 font-semibold">Registered</th>
                <th className="pb-3 font-semibold">Attended</th>
                <th className="pb-3 font-semibold">Certificates</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {filtered.length === 0 && !loading && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-zinc-500 text-xs">
                    <Users className="w-8 h-8 text-zinc-600 mx-auto mb-2" />
                    <p className="font-semibold text-zinc-300">No students found</p>
                    <p className="text-[11px] text-zinc-500 mt-1">Students will appear here once they register an account.</p>
                  </td>
                </tr>
              )}
              {filtered.map(s => (
                <tr key={s.id} className="hover:bg-zinc-800/30 transition">
                  <td className="py-3 font-mono font-bold text-white">{s.usn}</td>
                  <td className="py-3 font-medium text-zinc-200">
                    <div>{s.full_name}</div>
                    <div className="text-[11px] text-zinc-500 font-mono">{s.email}</div>
                  </td>
                  <td className="py-3 text-zinc-400">{s.department}</td>
                  <td className="py-3 text-zinc-400 font-mono">Sem {s.semester} - {s.section}</td>
                  <td className="py-3 text-zinc-200 font-mono font-semibold">{s.total_registered || 0}</td>
                  <td className="py-3 text-emerald-400 font-mono font-semibold">{s.total_attended || 0}</td>
                  <td className="py-3 text-zinc-200 font-mono font-semibold">{s.total_certificates || 0}</td>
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
