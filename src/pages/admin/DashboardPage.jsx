import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  CheckCircle,
  FileEdit,
  EyeOff,
  PlusCircle,
  Eye,
  QrCode,
  Edit,
  ArrowRight,
} from 'lucide-react';
import { getDashboardStats } from '../../services/recordsService';
import { formatAdminDate, formatDocumentDate } from '../../utils/formatters';
import StatusBadge from '../../components/admin/StatusBadge';

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const data = await getDashboardStats();
        if (active) setStats(data);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load dashboard metrics.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="py-12 text-center text-sm text-stone-500">
        Loading dashboard metrics…
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">
        {error}
      </div>
    );
  }

  const cards = [
    {
      label: 'Total Records',
      value: stats?.total ?? 0,
      icon: FileText,
      accent: 'text-stone-700 bg-stone-100',
    },
    {
      label: 'Published Records',
      value: stats?.published ?? 0,
      icon: CheckCircle,
      accent: 'text-emerald-700 bg-emerald-50',
    },
    {
      label: 'Draft Records',
      value: stats?.draft ?? 0,
      icon: FileEdit,
      accent: 'text-amber-700 bg-amber-50',
    },
    {
      label: 'Unpublished Records',
      value: stats?.unpublished ?? 0,
      icon: EyeOff,
      accent: 'text-maroon-700 bg-maroon-50',
    },
  ];

  const recent = stats?.recent || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-stone-900">Dashboard</h1>
          <p className="text-sm text-stone-500">
            Overview of individual records, publication status, and QR readiness.
          </p>
        </div>
        <Link to="/admin/records/new" className="btn-primary">
          <PlusCircle className="h-4 w-4" />
          <span>Add New Record</span>
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="admin-card p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-stone-500">
                  {card.label}
                </span>
                <div className={`rounded-md p-2 ${card.accent}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-3 text-3xl font-bold text-stone-900">
                {card.value}
              </div>
            </div>
          );
        })}
      </div>

      {/* Recently Added Records */}
      <div className="admin-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4">
          <h2 className="text-sm font-semibold text-stone-900">
            Recently Added Records
          </h2>
          <Link
            to="/admin/records"
            className="inline-flex items-center gap-1 text-xs font-medium text-maroon-700 hover:text-maroon-800"
          >
            <span>View All Records</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {recent.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-stone-500">
            No records have been created yet.{' '}
            <Link
              to="/admin/records/new"
              className="font-medium text-maroon-700 hover:underline"
            >
              Create your first record
            </Link>
            .
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-stone-200 bg-stone-50 text-xs font-semibold uppercase tracking-wider text-stone-500">
                <tr>
                  <th className="px-5 py-3">Record ID</th>
                  <th className="px-5 py-3">Person&apos;s Name</th>
                  <th className="px-5 py-3">Date Created</th>
                  <th className="px-5 py-3">Registration Deadline</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">QR Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {recent.map((rec) => (
                  <tr key={rec._id} className="hover:bg-stone-50">
                    <td className="px-5 py-3 font-mono text-xs font-semibold text-stone-800">
                      {rec.recordId}
                    </td>
                    <td className="px-5 py-3 font-medium text-stone-900">
                      {rec.personalDetails?.fullName || '—'}
                    </td>
                    <td className="px-5 py-3 text-xs text-stone-600">
                      {formatAdminDate(rec.createdAt)}
                    </td>
                    <td className="px-5 py-3 text-xs text-stone-600">
                      {formatDocumentDate(rec.personalDetails?.registrationDeadline, 'en')}
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={rec.publicationStatus} />
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge
                        status={rec.qrCode?.generated ? 'qr_ready' : 'qr_pending'}
                      />
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          to={`/admin/records/${rec.recordId}/edit`}
                          className="rounded p-1.5 text-stone-600 hover:bg-stone-100 hover:text-stone-900"
                          title="Edit"
                        >
                          <Edit className="h-4 w-4" />
                        </Link>
                        <Link
                          to={`/admin/records/${rec.recordId}/preview`}
                          className="rounded p-1.5 text-stone-600 hover:bg-stone-100 hover:text-stone-900"
                          title="Preview"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                        <Link
                          to={`/admin/records/${rec.recordId}/qr`}
                          className="rounded p-1.5 text-maroon-700 hover:bg-maroon-50"
                          title="QR Code"
                        >
                          <QrCode className="h-4 w-4" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
