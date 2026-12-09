import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Edit,
  QrCode,
  Globe,
  EyeOff,
  ExternalLink,
  AlertTriangle,
} from 'lucide-react';
import DocumentView from '../../components/document/DocumentView';
import StatusBadge from '../../components/admin/StatusBadge';
import {
  getRecordById,
  publishRecord,
  unpublishRecord,
} from '../../services/recordsService';
import { getPortalSettings } from '../../services/settingsService';
import { DEFAULT_PORTAL_SETTINGS } from '../../utils/portalDefaults';

export default function RecordPreviewPage() {
  const { id } = useParams();
  const [record, setRecord] = useState(null);
  const [branding, setBranding] = useState(DEFAULT_PORTAL_SETTINGS.branding);
  const [previewLang, setPreviewLang] = useState('ru');
  const [loading, setLoading] = useState(true);
  const [actionBusy, setActionBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const [recRes, setRes] = await Promise.all([
          getRecordById(id),
          getPortalSettings().catch(() => null),
        ]);
        if (!active) return;
        setRecord(recRes.record);
        if (setRes?.settings?.branding) {
          setBranding(setRes.settings.branding);
        }
      } catch (err) {
        if (active) setError(err.message || 'Failed to load record preview.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id]);

  async function handlePublishToggle() {
    if (!record) return;
    setActionBusy(true);
    setError('');
    setNotice('');
    try {
      const res =
        record.publicationStatus === 'published'
          ? await unpublishRecord(record.recordId)
          : await publishRecord(record.recordId);
      setRecord(res.record);
      setNotice(
        res.record.publicationStatus === 'published'
          ? 'Record published successfully.'
          : 'Record unpublished.'
      );
    } catch (err) {
      setError(err.message || 'Failed to update publication status.');
    } finally {
      setActionBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="py-12 text-center text-sm text-stone-500">
        Loading preview…
      </div>
    );
  }

  if (!record) {
    return (
      <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">
        {error || 'Record not found.'}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Admin Control Header */}
      <div className="admin-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link
              to="/admin/records"
              className="mb-1 inline-flex items-center gap-1 text-xs font-medium text-stone-500 hover:text-stone-800"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to All Records</span>
            </Link>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-lg font-bold text-stone-900">
                Document Preview:{' '}
                <span className="font-mono text-maroon-700">{record.recordId}</span>
              </h1>
              <StatusBadge status={record.publicationStatus} />
              <StatusBadge
                status={record.translations?.reviewed ? 'reviewed' : 'needs_review'}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={`/admin/records/${record.recordId}/edit`}
              className="btn-secondary"
            >
              <Edit className="h-4 w-4" />
              <span>Edit</span>
            </Link>
            <Link
              to={`/admin/records/${record.recordId}/qr`}
              className="btn-secondary"
            >
              <QrCode className="h-4 w-4 text-maroon-700" />
              <span>QR Code</span>
            </Link>
            {record.publicationStatus === 'published' && record.publicId && (
              <a
                href={`/ru/${record.publicId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                <ExternalLink className="h-4 w-4" />
                <span>Open Public Page</span>
              </a>
            )}
            <button
              type="button"
              disabled={actionBusy}
              onClick={handlePublishToggle}
              className="btn-primary"
            >
              {record.publicationStatus === 'published' ? (
                <>
                  <EyeOff className="h-4 w-4" />
                  <span>Unpublish</span>
                </>
              ) : (
                <>
                  <Globe className="h-4 w-4" />
                  <span>Publish Record</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Language Mode Toggle Tabs (Admin Only!) */}
        <div className="flex flex-col gap-3 border-t border-stone-200 pt-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="inline-flex rounded-md border border-stone-300 bg-stone-100 p-0.5">
            <button
              type="button"
              onClick={() => setPreviewLang('en')}
              className={`rounded px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                previewLang === 'en'
                  ? 'bg-white text-maroon-800 shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              English Preview (Admin Reference)
            </button>
            <button
              type="button"
              onClick={() => setPreviewLang('ru')}
              className={`rounded px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                previewLang === 'ru'
                  ? 'bg-white text-maroon-800 shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Russian Preview (Exact QR Visitor View)
            </button>
          </div>

          <span className="text-xs text-stone-500">
            {previewLang === 'ru'
              ? 'Showing exact Russian layout rendered to QR visitors (from saved Russian translation).'
              : 'Showing English admin preview using the exact same document layout.'}
          </span>
        </div>

        {!record.translations?.reviewed && previewLang === 'ru' && (
          <div className="flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
            <span>
              Russian translation has not been marked as reviewed yet.{' '}
              <Link
                to={`/admin/records/${record.recordId}/edit`}
                className="font-semibold underline"
              >
                Review and confirm translation
              </Link>{' '}
              before publishing.
            </span>
          </div>
        )}

        {error && (
          <div className="rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-800">
            {error}
          </div>
        )}
        {notice && (
          <div className="rounded-md border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
            {notice}
          </div>
        )}
      </div>

      {/* Rendered Document Frame */}
      <div className="overflow-hidden rounded-md border border-stone-300 bg-stone-200">
        <DocumentView
          record={record}
          language={previewLang}
          branding={branding}
        />
      </div>
    </div>
  );
}
