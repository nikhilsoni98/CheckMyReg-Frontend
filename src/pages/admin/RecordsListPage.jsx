import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  PlusCircle,
  Eye,
  Edit,
  FileSearch,
  QrCode,
  Download,
  Globe,
  EyeOff,
  Trash2,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
} from 'lucide-react';
import {
  listRecords,
  generateQrCode,
  downloadQrFile,
  publishRecord,
  unpublishRecord,
  deleteRecord,
} from '../../services/recordsService';
import { formatAdminDate, formatDocumentDate } from '../../utils/formatters';
import StatusBadge from '../../components/admin/StatusBadge';
import ConfirmModal from '../../components/admin/ConfirmModal';
import RecordViewModal from '../../components/admin/RecordViewModal';

export default function RecordsListPage() {
  const [records, setRecords] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, totalPages: 1, limit: 10 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [bannerError, setBannerError] = useState('');
  const [bannerSuccess, setBannerSuccess] = useState('');
  const [actionLoadingId, setActionLoadingId] = useState('');

  const [viewRecord, setViewRecord] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadRecords = useCallback(async () => {
    setLoading(true);
    setBannerError('');
    try {
      const res = await listRecords({
        search: search.trim(),
        status: statusFilter,
        page,
        limit: 10,
      });
      setRecords(res.items || []);
      setMeta({
        total: res.total || 0,
        page: res.page || 1,
        totalPages: res.totalPages || 1,
        limit: res.limit || 10,
      });
    } catch (err) {
      setBannerError(err.message || 'Failed to load records.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadRecords();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadRecords]);

  async function handleGenerateQr(rec) {
    setActionLoadingId(rec.recordId);
    setBannerError('');
    setBannerSuccess('');
    try {
      await generateQrCode(rec.recordId);
      setBannerSuccess(`Permanent QR code generated for ${rec.recordId}.`);
      await loadRecords();
    } catch (err) {
      setBannerError(err.message || 'Failed to generate QR code.');
    } finally {
      setActionLoadingId('');
    }
  }

  async function handleDownloadQr(rec) {
    setActionLoadingId(rec.recordId);
    setBannerError('');
    try {
      await downloadQrFile(rec.recordId, 'png');
    } catch (err) {
      setBannerError(err.message || 'Failed to download QR code.');
    } finally {
      setActionLoadingId('');
    }
  }

  async function handlePublish(rec) {
    setActionLoadingId(rec.recordId);
    setBannerError('');
    setBannerSuccess('');
    try {
      await publishRecord(rec.recordId);
      setBannerSuccess(`Record ${rec.recordId} is now published.`);
      await loadRecords();
    } catch (err) {
      setBannerError(
        err.message ||
          'Unable to publish record. Ensure all required fields are complete and the Russian translation is marked reviewed.'
      );
    } finally {
      setActionLoadingId('');
    }
  }

  async function handleUnpublish(rec) {
    setActionLoadingId(rec.recordId);
    setBannerError('');
    setBannerSuccess('');
    try {
      await unpublishRecord(rec.recordId);
      setBannerSuccess(
        `Record ${rec.recordId} has been unpublished. Its permanent QR identifier remains preserved.`
      );
      await loadRecords();
    } catch (err) {
      setBannerError(err.message || 'Failed to unpublish record.');
    } finally {
      setActionLoadingId('');
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setBannerError('');
    setBannerSuccess('');
    try {
      await deleteRecord(deleteTarget.recordId);
      setBannerSuccess(`Record ${deleteTarget.recordId} has been deleted.`);
      setDeleteTarget(null);
      await loadRecords();
    } catch (err) {
      setBannerError(err.message || 'Failed to delete record.');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-stone-900">All Records</h1>
          <p className="text-sm text-stone-500">
            Manage individual records, translations, publication states, and permanent QR codes.
          </p>
        </div>
        <Link to="/admin/records/new" className="btn-primary">
          <PlusCircle className="h-4 w-4" />
          <span>Add New Record</span>
        </Link>
      </div>

      {/* Filters */}
      <div className="admin-card p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by Record ID or person's name…"
            className="admin-input pl-9"
          />
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="statusFilter" className="text-xs font-medium text-stone-600">
            Status:
          </label>
          <select
            id="statusFilter"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="admin-input w-40"
          >
            <option value="">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="unpublished">Unpublished</option>
          </select>
        </div>
      </div>

      {bannerError && (
        <div className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3.5 text-sm text-red-800">
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
          <span>{bannerError}</span>
        </div>
      )}

      {bannerSuccess && (
        <div className="rounded-md border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800">
          {bannerSuccess}
        </div>
      )}

      {/* Records Table */}
      <div className="admin-card overflow-hidden">
        {loading ? (
          <div className="px-6 py-12 text-center text-sm text-stone-500">
            Loading records…
          </div>
        ) : records.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-stone-500">
            No matching records found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-stone-200 bg-stone-50 text-xs font-semibold uppercase tracking-wider text-stone-500">
                <tr>
                  <th className="px-4 py-3">Record ID</th>
                  <th className="px-4 py-3">Person&apos;s Name</th>
                  <th className="px-4 py-3">Date Created</th>
                  <th className="px-4 py-3">Registration Deadline</th>
                  <th className="px-4 py-3">Publication Status</th>
                  <th className="px-4 py-3">QR Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {records.map((rec) => {
                  const busy = actionLoadingId === rec.recordId;
                  return (
                    <tr key={rec._id} className="hover:bg-stone-50">
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-stone-800 whitespace-nowrap">
                        {rec.recordId}
                      </td>
                      <td className="px-4 py-3 font-medium text-stone-900">
                        <div>{rec.personalDetails?.fullName || '—'}</div>
                        {!rec.translations?.reviewed && (
                          <div className="text-[11px] text-amber-700">
                            Translation review pending
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-stone-600 whitespace-nowrap">
                        {formatAdminDate(rec.createdAt)}
                      </td>
                      <td className="px-4 py-3 text-xs text-stone-600 whitespace-nowrap">
                        {formatDocumentDate(
                          rec.personalDetails?.registrationDeadline,
                          'en'
                        )}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <StatusBadge status={rec.publicationStatus} />
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <StatusBadge
                          status={rec.qrCode?.generated ? 'qr_ready' : 'qr_pending'}
                        />
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex flex-wrap items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setViewRecord(rec)}
                            className="rounded p-1.5 text-stone-600 hover:bg-stone-100 hover:text-stone-900"
                            title="View Details"
                          >
                            <FileSearch className="h-4 w-4" />
                          </button>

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
                            title="Preview (EN / RU)"
                          >
                            <Eye className="h-4 w-4" />
                          </Link>

                          {!rec.qrCode?.generated ? (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleGenerateQr(rec)}
                              className="rounded p-1.5 text-maroon-700 hover:bg-maroon-50 disabled:opacity-40"
                              title="Generate QR"
                            >
                              <QrCode className="h-4 w-4" />
                            </button>
                          ) : (
                            <>
                              <Link
                                to={`/admin/records/${rec.recordId}/qr`}
                                className="rounded p-1.5 text-maroon-700 hover:bg-maroon-50"
                                title="QR Manager"
                              >
                                <QrCode className="h-4 w-4" />
                              </Link>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleDownloadQr(rec)}
                                className="rounded p-1.5 text-stone-600 hover:bg-stone-100 hover:text-stone-900 disabled:opacity-40"
                                title="Download QR (PNG)"
                              >
                                <Download className="h-4 w-4" />
                              </button>
                            </>
                          )}

                          {rec.publicationStatus === 'published' ? (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleUnpublish(rec)}
                              className="rounded p-1.5 text-amber-700 hover:bg-amber-50 disabled:opacity-40"
                              title="Unpublish"
                            >
                              <EyeOff className="h-4 w-4" />
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handlePublish(rec)}
                              className="rounded p-1.5 text-emerald-700 hover:bg-emerald-50 disabled:opacity-40"
                              title="Publish"
                            >
                              <Globe className="h-4 w-4" />
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => setDeleteTarget(rec)}
                            className="rounded p-1.5 text-red-600 hover:bg-red-50 disabled:opacity-40"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {meta.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-stone-200 bg-stone-50 px-5 py-3 text-xs text-stone-600">
            <div>
              Showing page <span className="font-semibold">{meta.page}</span> of{' '}
              <span className="font-semibold">{meta.totalPages}</span> ({meta.total}{' '}
              records)
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={meta.page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="btn-secondary px-2.5 py-1.5 text-xs"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>Prev</span>
              </button>
              <button
                type="button"
                disabled={meta.page >= meta.totalPages}
                onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
                className="btn-secondary px-2.5 py-1.5 text-xs"
              >
                <span>Next</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      <RecordViewModal record={viewRecord} onClose={() => setViewRecord(null)} />

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Record"
        message={
          deleteTarget
            ? `Are you sure you want to permanently delete ${deleteTarget.recordId} (${deleteTarget.personalDetails?.fullName})? Its QR link will immediately stop displaying information.`
            : ''
        }
        confirmLabel="Delete Record"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
