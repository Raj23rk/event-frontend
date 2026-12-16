import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { PaytechWorkshopRegistration, PaytechWorkshopStats } from '../types';
import {
  Search,
  RefreshCw,
  Download,
  Users,
  CheckCircle2,
  Clock,
  UserCheck,
  Sparkles,
  Trash2,
  Eye,
  X,
  ArrowLeft,
  Building2,
} from 'lucide-react';

interface PaytechWorkshopAdminPageProps {
  onBackToLanding: () => void;
}

export const PaytechWorkshopAdminPage: React.FC<PaytechWorkshopAdminPageProps> = ({
  onBackToLanding,
}) => {
  const [registrations, setRegistrations] = useState<PaytechWorkshopRegistration[]>([]);
  const [stats, setStats] = useState<PaytechWorkshopStats | null>(null);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [checkInFilter, setCheckInFilter] = useState<'all' | 'true' | 'false'>('all');
  const [selectedReg, setSelectedReg] = useState<PaytechWorkshopRegistration | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [list, statsRes] = await Promise.all([
        api.getPaytechWorkshopRegistrations({
          search: search || undefined,
          checkedIn: checkInFilter,
        }),
        api.getPaytechWorkshopStats(),
      ]);
      setRegistrations(Array.isArray(list) ? list : []);
      setStats(statsRes);
    } catch (err) {
      console.error('Failed to load PayTech workshop registrations', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [checkInFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchData();
  };

  const handleToggleCheckIn = async (reg: PaytechWorkshopRegistration) => {
    try {
      const updated = await api.togglePaytechWorkshopCheckIn(reg._id);
      setRegistrations((prev) => prev.map((r) => (r._id === updated._id ? updated : r)));
      setNotice(
        `${updated.registrationCode} (${updated.name}) marked as ${
          updated.checkedIn ? 'Checked In ✓' : 'Not Checked In'
        }`,
      );
      setTimeout(() => setNotice(null), 3000);
      fetchData();
    } catch (err: any) {
      alert(err.message || 'Could not update check-in status');
    }
  };

  const handleDelete = async (reg: PaytechWorkshopRegistration) => {
    if (!window.confirm(`Delete registration ${reg.registrationCode} (${reg.name})?`)) return;
    try {
      await api.deletePaytechWorkshopRegistration(reg._id);
      setNotice(`Deleted ${reg.registrationCode}`);
      setTimeout(() => setNotice(null), 3000);
      fetchData();
    } catch (err: any) {
      alert(err.message || 'Failed to delete registration');
    }
  };

  const handleExportCSV = () => {
    const headers = [
      'Entry Code',
      'Name',
      'Mobile',
      'WhatsApp',
      'Email',
      'College / Company',
      'City',
      'Skill Level',
      'Checked In',
      'Registered At',
    ];
    const rows = registrations.map((r) => [
      r.registrationCode,
      `"${(r.name || '').replace(/"/g, '""')}"`,
      r.mobile,
      r.whatsapp || r.mobile,
      r.email || '',
      `"${(r.collegeOrCompany || '').replace(/"/g, '""')}"`,
      `"${(r.city || '').replace(/"/g, '""')}"`,
      `"${(r.skillLevel || '').replace(/"/g, '""')}"`,
      r.checkedIn ? 'Yes' : 'No',
      r.createdAt,
    ]);

    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `WG_PT_Workshop_Registrations_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-blue-700">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>19 Dec • 10 AM – 12 PM • React + Python + Razorpay</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-blue-950 mt-0.5">
            PayTech Builder Workshop — Admin Portal
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage free registrations (<span className="font-mono font-bold">WG_PT_XXX</span>), venue check-ins, and CSV exports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onBackToLanding}
            className="px-4 py-2 bg-white border border-slate-300 hover:bg-slate-100 rounded-xl text-xs font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Registration Page
          </button>
          <button
            onClick={handleExportCSV}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow cursor-pointer"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <button
            onClick={fetchData}
            className="px-4 py-2 bg-blue-950 hover:bg-slate-900 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
        </div>
      </div>

      {notice && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 uppercase mb-1">
            <span>Total Registered</span>
            <Users className="w-4 h-4 text-blue-950" />
          </div>
          <div className="text-2xl font-black text-blue-950 font-mono">
            {stats?.totalRegistrations ?? 0}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Free Workshop Passes</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-[11px] font-bold text-emerald-800 uppercase mb-1">
            <span>Venue Checked-In</span>
            <UserCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-700 font-mono">
            {stats?.checkedInCount ?? 0}
          </div>
          <div className="text-[11px] text-emerald-700 font-semibold mt-1">Present on 19 Dec</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-[11px] font-bold text-amber-700 uppercase mb-1">
            <span>Pending Arrival</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-black text-amber-700 font-mono">
            {stats?.pendingCheckInCount ?? 0}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Not yet checked in</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 uppercase mb-1">
            <span>Colleges / Companies</span>
            <Building2 className="w-4 h-4 text-blue-700" />
          </div>
          <div className="text-2xl font-black text-slate-900 font-mono">
            {new Set(registrations.map((r) => r.collegeOrCompany.toLowerCase())).size}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Unique organizations</div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <form
        onSubmit={handleSearchSubmit}
        className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center gap-3"
      >
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search by WG_PT_001, Name, Mobile, College/Company..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-xl text-xs outline-none focus:ring-2 focus:ring-blue-900"
          />
        </div>

        <select
          value={checkInFilter}
          onChange={(e) => setCheckInFilter(e.target.value as any)}
          className="px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold bg-white"
        >
          <option value="all">All Attendance</option>
          <option value="true">Checked In Only</option>
          <option value="false">Pending Arrival</option>
        </select>

        <button
          type="submit"
          className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold cursor-pointer"
        >
          Search
        </button>
      </form>

      {/* Registrations Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-blue-950 text-white uppercase text-[10px] tracking-wider">
                <th className="py-3.5 px-4">Code</th>
                <th className="py-3.5 px-4">Participant</th>
                <th className="py-3.5 px-4">College / Company</th>
                <th className="py-3.5 px-4">Skill Level</th>
                <th className="py-3.5 px-4 text-center">Venue Check-In</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    Loading registrations...
                  </td>
                </tr>
              ) : registrations.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    No registrations found.
                  </td>
                </tr>
              ) : (
                registrations.map((reg) => (
                  <tr key={reg._id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="font-mono font-black text-xs bg-blue-950 text-amber-300 px-2.5 py-1 rounded-lg">
                        {reg.registrationCode}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-extrabold text-blue-950">{reg.name}</div>
                      <a
                        href={`tel:${reg.mobile}`}
                        className="text-[11px] font-mono text-slate-600 hover:text-blue-700"
                      >
                        {reg.mobile}
                      </a>
                      {reg.email && <div className="text-[10px] text-slate-400">{reg.email}</div>}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-800">{reg.collegeOrCompany}</div>
                      <div className="text-[11px] text-slate-500">{reg.city || 'Sivakasi'}</div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="bg-slate-100 text-slate-800 text-[10px] font-bold px-2.5 py-1 rounded-full">
                        {reg.skillLevel || 'Beginner (Student / Fresher)'}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <button
                        onClick={() => handleToggleCheckIn(reg)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                          reg.checkedIn
                            ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-300'
                        }`}
                      >
                        {reg.checkedIn ? 'Checked In ✓' : 'Mark Present'}
                      </button>
                    </td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => setSelectedReg(reg)}
                          className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-900 rounded-lg border border-blue-200 cursor-pointer"
                          title="View Details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(reg)}
                          className="p-1.5 bg-red-50 hover:bg-red-100 text-red-700 rounded-lg border border-red-200 cursor-pointer"
                          title="Delete Registration"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Details Modal */}
      {selectedReg && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] uppercase font-bold text-blue-700">
                  PayTech Builder Free Pass
                </span>
                <h3 className="text-lg font-black text-blue-950 font-mono">
                  {selectedReg.registrationCode}
                </h3>
              </div>
              <button
                onClick={() => setSelectedReg(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-4 rounded-2xl border border-slate-200">
              <div>
                <span className="text-slate-400 block">Name</span>
                <span className="font-bold text-slate-900">{selectedReg.name}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Mobile</span>
                <span className="font-bold font-mono text-slate-900">{selectedReg.mobile}</span>
              </div>
              <div>
                <span className="text-slate-400 block">WhatsApp</span>
                <span className="font-bold font-mono text-slate-900">
                  {selectedReg.whatsapp || selectedReg.mobile}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Email</span>
                <span className="font-bold text-slate-900 break-all">
                  {selectedReg.email || 'N/A'}
                </span>
              </div>
              <div className="col-span-2">
                <span className="text-slate-400 block">College / Company</span>
                <span className="font-bold text-slate-900">{selectedReg.collegeOrCompany}</span>
              </div>
              <div className="col-span-2">
                <span className="text-slate-400 block">Skill Level</span>
                <span className="font-bold text-slate-900">{selectedReg.skillLevel}</span>
              </div>
            </div>

            <button
              onClick={() => setSelectedReg(null)}
              className="w-full py-2.5 bg-blue-950 hover:bg-slate-900 text-white rounded-xl text-xs font-bold cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaytechWorkshopAdminPage;
