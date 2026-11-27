import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { AiWorkshopRegistration, AiWorkshopStats } from '../types';
import {
  Search,
  RefreshCw,
  Download,
  Users,
  CreditCard,
  CheckCircle2,
  Clock,
  Building2,
  Sparkles,
  Trash2,
  Eye,
  X,
  ArrowLeft,
  UserCheck,
} from 'lucide-react';

interface AiWorkshopAdminPageProps {
  onBackToLanding: () => void;
}

export const AiWorkshopAdminPage: React.FC<AiWorkshopAdminPageProps> = ({ onBackToLanding }) => {
  const [registrations, setRegistrations] = useState<AiWorkshopRegistration[]>([]);
  const [stats, setStats] = useState<AiWorkshopStats | null>(null);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'paid' | 'pending'>('all');
  const [checkInFilter, setCheckInFilter] = useState<'all' | 'true' | 'false'>('all');
  const [selectedReg, setSelectedReg] = useState<AiWorkshopRegistration | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [list, statsRes] = await Promise.all([
        api.getAiWorkshopRegistrations({
          search: search || undefined,
          paymentStatus: statusFilter,
          checkedIn: checkInFilter,
        }),
        api.getAiWorkshopStats(),
      ]);
      setRegistrations(Array.isArray(list) ? list : []);
      setStats(statsRes);
    } catch (err) {
      console.error('Failed to load AI workshop registrations', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [statusFilter, checkInFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchData();
  };

  const handleToggleCheckIn = async (reg: AiWorkshopRegistration) => {
    try {
      const updated = await api.toggleAiWorkshopCheckIn(reg._id);
      setRegistrations((prev) => prev.map((r) => (r._id === updated._id ? updated : r)));
      setNotice(
        `${updated.registrationCode || updated.name} marked as ${
          updated.checkedIn ? 'Checked In ✓' : 'Not Checked In'
        }`,
      );
      setTimeout(() => setNotice(null), 3000);
      fetchData();
    } catch (err: any) {
      alert(err.message || 'Could not update check-in status');
    }
  };

  const handleDelete = async (reg: AiWorkshopRegistration) => {
    if (!window.confirm(`Delete registration for ${reg.name} (${reg.companyName})?`)) return;
    try {
      await api.deleteAiWorkshopRegistration(reg._id);
      setNotice(`Deleted registration for ${reg.name}`);
      setTimeout(() => setNotice(null), 3000);
      fetchData();
    } catch (err: any) {
      alert(err.message || 'Failed to delete registration');
    }
  };

  const handleExportCSV = () => {
    const headers = [
      'Code',
      'Name',
      'Mobile',
      'Email',
      'Company Name',
      'Role',
      'Count',
      'Total Amount (INR)',
      'Payment Status',
      'Payment Method',
      'Transaction ID',
      'Checked In',
      'Created At',
    ];
    const rows = registrations.map((r) => [
      r.registrationCode || 'PENDING',
      `"${(r.name || '').replace(/"/g, '""')}"`,
      r.mobile,
      r.email || '',
      `"${(r.companyName || '').replace(/"/g, '""')}"`,
      `"${(r.role || '').replace(/"/g, '""')}"`,
      r.attendeeCount,
      r.totalAmount,
      r.paymentStatus,
      `"${(r.paymentMethod || '').replace(/"/g, '""')}"`,
      r.transactionId || '',
      r.checkedIn ? 'Yes' : 'No',
      r.createdAt,
    ]);

    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `WG_AI_Workshop_Registrations_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-orange-600">
            <Sparkles className="w-4 h-4" />
            <span>Dec 9, 2026 • AI Tools for Business Workshop</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-blue-950 mt-0.5">
            AI Workshop Admin &amp; Attendance Portal
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage registrations, verify ₹777 payments, auto-generated <span className="font-mono font-bold">WG_AI_XXX</span> codes, and venue check-ins.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onBackToLanding}
            className="px-4 py-2 bg-white border border-slate-300 hover:bg-slate-100 rounded-xl text-xs font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Landing Page
          </button>
          <button
            onClick={handleExportCSV}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow cursor-pointer"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <button
            onClick={fetchData}
            className="px-4 py-2 bg-blue-900 hover:bg-blue-950 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow cursor-pointer"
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
            <span>Total Paid Seats</span>
            <Users className="w-4 h-4 text-blue-900" />
          </div>
          <div className="text-2xl font-black text-blue-950 font-mono">
            {stats?.totalAttendeesPaid ?? 0}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            {stats?.paidCount ?? 0} Paid / {stats?.pendingCount ?? 0} Pending
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-[11px] font-bold text-emerald-800 uppercase mb-1">
            <span>Total Revenue</span>
            <CreditCard className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-700 font-mono">
            ₹{(stats?.totalRevenue ?? 0).toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-emerald-700 font-semibold mt-1">
            @ ₹{stats?.feePerPerson ?? 777} per person
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-[11px] font-bold text-orange-700 uppercase mb-1">
            <span>Venue Checked-In</span>
            <UserCheck className="w-4 h-4 text-orange-600" />
          </div>
          <div className="text-2xl font-black text-orange-600 font-mono">
            {stats?.checkedInCount ?? 0} / {stats?.totalAttendeesPaid ?? 0}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Dec 9 Attendance</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 uppercase mb-1">
            <span>Companies</span>
            <Building2 className="w-4 h-4 text-blue-800" />
          </div>
          <div className="text-2xl font-black text-slate-900 font-mono">
            {new Set(registrations.map((r) => r.companyName.toLowerCase())).size}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Participating businesses</div>
        </div>
      </div>

      {/* Filters & Search */}
      <form
        onSubmit={handleSearchSubmit}
        className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center gap-3"
      >
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search by WG_AI_001, Name, Mobile, Company or Role..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-xl text-xs outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as any)}
          className="px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold bg-white"
        >
          <option value="all">All Payment Status</option>
          <option value="paid">Paid Only</option>
          <option value="pending">Pending Only</option>
        </select>

        <select
          value={checkInFilter}
          onChange={(e) => setCheckInFilter(e.target.value as any)}
          className="px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold bg-white"
        >
          <option value="all">All Check-In Status</option>
          <option value="true">Checked In</option>
          <option value="false">Not Checked In</option>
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
              <tr className="bg-slate-900 text-white uppercase text-[10px] tracking-wider">
                <th className="py-3.5 px-4">Code</th>
                <th className="py-3.5 px-4">Attendee</th>
                <th className="py-3.5 px-4">Company &amp; Role</th>
                <th className="py-3.5 px-4 text-center">Count &amp; Fee</th>
                <th className="py-3.5 px-4 text-center">Payment</th>
                <th className="py-3.5 px-4 text-center">Venue Check-In</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    Loading AI Workshop registrations...
                  </td>
                </tr>
              ) : registrations.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    No registrations found matching the current filters.
                  </td>
                </tr>
              ) : (
                registrations.map((reg) => {
                  const isPaid = reg.paymentStatus === 'paid';
                  return (
                    <tr key={reg._id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {reg.registrationCode ? (
                          <span className="font-mono font-black text-xs bg-slate-900 text-orange-400 px-2.5 py-1 rounded-lg">
                            {reg.registrationCode}
                          </span>
                        ) : (
                          <span className="font-mono text-[10px] text-slate-400 italic">
                            Unassigned
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-extrabold text-blue-950">{reg.name}</div>
                        <a
                          href={`tel:${reg.mobile}`}
                          className="text-[11px] font-mono text-slate-600 hover:text-blue-600"
                        >
                          {reg.mobile}
                        </a>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-800">{reg.companyName}</div>
                        <div className="text-[11px] text-orange-700 font-semibold">{reg.role}</div>
                      </td>

                      <td className="py-3.5 px-4 text-center whitespace-nowrap">
                        <div className="font-black text-slate-900 font-mono">
                          {reg.attendeeCount} × ₹{reg.feePerPerson || 777}
                        </div>
                        <div className="text-[11px] font-extrabold text-emerald-700 font-mono">
                          ₹{reg.totalAmount.toLocaleString('en-IN')}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-center whitespace-nowrap">
                        {isPaid ? (
                          <div>
                            <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold px-2 py-0.5 rounded-full text-[10px]">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              Paid
                            </span>
                            <div className="text-[10px] text-slate-500 mt-0.5">
                              {reg.paymentMethod}
                            </div>
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-800 border border-amber-300 font-semibold px-2 py-0.5 rounded-full text-[10px]">
                            <Clock className="w-3 h-3 text-amber-600" />
                            Pending
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-center whitespace-nowrap">
                        {isPaid ? (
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
                        ) : (
                          <span className="text-[10px] text-slate-400 italic">Awaiting Pay</span>
                        )}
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
                  );
                })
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
                <span className="text-[10px] uppercase font-bold text-orange-600">
                  AI Workshop Pass Details
                </span>
                <h3 className="text-lg font-black text-blue-950">
                  {selectedReg.registrationCode || selectedReg.bookingRef}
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
                <span className="text-slate-400 block">Company</span>
                <span className="font-bold text-slate-900">{selectedReg.companyName}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Role</span>
                <span className="font-bold text-slate-900">{selectedReg.role}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Seats Count</span>
                <span className="font-bold text-slate-900">{selectedReg.attendeeCount}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Total Amount</span>
                <span className="font-black font-mono text-emerald-700">
                  ₹{selectedReg.totalAmount.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="col-span-2">
                <span className="text-slate-400 block">Transaction ID</span>
                <span className="font-mono text-slate-800 break-all">
                  {selectedReg.transactionId || 'N/A'}
                </span>
              </div>
            </div>

            <button
              onClick={() => setSelectedReg(null)}
              className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AiWorkshopAdminPage;
