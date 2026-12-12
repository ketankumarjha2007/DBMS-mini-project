import React, { useState, useEffect } from 'react';
import { Search, Users, X } from 'lucide-react';
import api from '../../api/axios';

const SERIF = "font-['Fraunces',Georgia,'Times_New_Roman',serif]";
const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300';
const FIELD =
  'w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 transition focus:border-[#d8b46a] focus:outline-none focus:ring-2 focus:ring-[#d8b46a]/25';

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

  // Departments come from the actual student records, so nothing is missing from the filter
  const departments = [...new Set(students.map((s) => s.department).filter(Boolean))].sort();

  const q = search.trim().toLowerCase();
  const filtered = students.filter((s) => {
    const matchesSearch =
      !q ||
      s.full_name?.toLowerCase().includes(q) ||
      s.usn?.toLowerCase().includes(q) ||
      s.email?.toLowerCase().includes(q);
    const matchesDept = selectedDept === 'ALL' || s.department === selectedDept;
    return matchesSearch && matchesDept;
  });

  const isFiltering = q !== '' || selectedDept !== 'ALL';
  const clearFilters = () => {
    setSearch('');
    setSelectedDept('ALL');
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-end justify-between gap-6 border-b border-zinc-800 pb-7">
        <div className="min-w-0">
          <h1 className={`${SERIF} text-4xl font-semibold leading-[1.05] tracking-tight text-white sm:text-5xl`}>
            Student directory
          </h1>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-zinc-400">
            Every registered student, with how many events they've booked, attended and earned certificates for.
          </p>
        </div>

        {!loading && students.length > 0 && (
          <div className="shrink-0 text-right">
            <p className={`${SERIF} text-6xl font-semibold leading-none text-[#d8b46a] tabular-nums`}>
              {filtered.length.toLocaleString('en-IN')}
            </p>
            <p className="mt-1 text-sm text-zinc-400">
              {isFiltering ? `of ${students.length.toLocaleString('en-IN')} students` : filtered.length === 1 ? 'student' : 'students'}
            </p>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-zinc-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, USN or email"
            aria-label="Search students by name, USN or email"
            className={`${FIELD} pl-10`}
          />
        </div>

        <select
          value={selectedDept}
          onChange={(e) => setSelectedDept(e.target.value)}
          aria-label="Filter by department"
          className={`${FIELD} sm:w-72`}
        >
          <option value="ALL">All departments</option>
          {departments.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>

        {isFiltering && (
          <button
            type="button"
            onClick={clearFilters}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold text-zinc-300 transition hover:bg-zinc-900 hover:text-white ${FOCUS}`}
          >
            <X className="h-4 w-4" />
            <span>Clear</span>
          </button>
        )}
      </div>

      {/* Table */}
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5 sm:p-7">
        {loading ? (
          <div className="space-y-3" aria-busy="true" aria-label="Loading students">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="h-12 animate-pulse rounded-xl bg-zinc-800" />
            ))}
          </div>
        ) : students.length === 0 ? (
          <div className="py-14 text-center">
            <Users className="mx-auto mb-3 h-8 w-8 text-zinc-600" />
            <p className="font-semibold text-white">No students yet</p>
            <p className="mt-1 text-sm text-zinc-400">Students appear here once they create an account.</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-14 text-center">
            <p className="font-semibold text-white">No students match these filters</p>
            <p className="mt-1 text-sm text-zinc-400">Try a different spelling, or search by USN instead.</p>
            <button
              type="button"
              onClick={clearFilters}
              className={`mt-4 text-sm font-semibold text-[#d8b46a] underline underline-offset-4 transition hover:text-[#e6c67f] ${FOCUS}`}
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[50rem] text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-800 text-[13px] text-zinc-400">
                  <th className="pb-3 pr-4 font-semibold">Student</th>
                  <th className="pb-3 pr-4 font-semibold">USN</th>
                  <th className="pb-3 pr-4 font-semibold">Department</th>
                  <th className="pb-3 pr-4 font-semibold">Attendance</th>
                  <th className="pb-3 text-right font-semibold">Certificates</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/70">
                {filtered.map((s) => {
                  const registered = Number(s.total_registered) || 0;
                  const attended = Number(s.total_attended) || 0;
                  const pct = registered > 0 ? Math.min(100, Math.round((attended / registered) * 100)) : 0;

                  return (
                    <tr key={s.id} className="transition hover:bg-white/[0.03]">
                      <td className="py-3.5 pr-4">
                        <p className="font-semibold text-white">{s.full_name}</p>
                        <p className="mt-0.5 break-all text-[13px] text-zinc-400">{s.email}</p>
                      </td>
                      <td className="py-3.5 pr-4">
                        <span className="inline-block rounded-lg border border-[#d8b46a]/40 bg-[#d8b46a]/10 px-2.5 py-1 text-[13px] font-bold tracking-wide text-[#e6c67f]">
                          {s.usn}
                        </span>
                      </td>
                      <td className="py-3.5 pr-4">
                        <p className="text-zinc-300">{s.department}</p>
                        {(s.semester || s.section) && (
                          <p className="mt-0.5 text-[13px] text-zinc-500">
                            {s.semester ? `Semester ${s.semester}` : ''}
                            {s.semester && s.section ? ', ' : ''}
                            {s.section ? `section ${s.section}` : ''}
                          </p>
                        )}
                      </td>
                      <td className="w-48 py-3.5 pr-4">
                        <p className="text-[13px] tabular-nums text-zinc-300">
                          <span className="font-semibold text-white">{attended}</span> of {registered} attended
                        </p>
                        <div
                          className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-zinc-800"
                          role="img"
                          aria-label={`${pct}% attendance`}
                        >
                          <div className="h-full rounded-full bg-emerald-400" style={{ width: `${pct}%` }} />
                        </div>
                      </td>
                      <td className="py-3.5 text-right font-semibold tabular-nums text-zinc-200">
                        {s.total_certificates || 0}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default ManageStudentsPage;