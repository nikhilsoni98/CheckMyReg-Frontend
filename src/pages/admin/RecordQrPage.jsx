import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  QrCode,
  Download,
  Copy,
  Check,
  ExternalLink,
  AlertTriangle,
  Globe,
  ShieldCheck,
} from 'lucide-react';
import StatusBadge from '../../components/admin/StatusBadge';
import {
  getQrCodeDetails,
  generateQrCode,
  downloadQrFile,
  publishRecord,
} from '../../services/recordsService';
import { formatAdminDateTime } from '../../utils/formatters';

export default function RecordQrPage() {
  const { id } = useParams();
  const [record, setRecord] = useState(null);
  const [qrData, setQrData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try {
      const res = await getQrCodeDetails(id);
      setRecord(res.record);
      setQrData(res.qr || null);
    } catch (err) {
      setError(err.message || 'Failed to load QR details.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function handleGenerate() {
    setGenerating(true);
    setError('');
    try {
      const res = await generateQrCode(id);
      setRecord(res.record);
      setQrData(res.qr);
    } catch (err) {
      setError(err.message || 'Failed to generate QR code.');
    } finally {
      setGenerating(false);
    }
  }

  async function handlePublish() {
    setPublishing(true);
    setError('');
    try {
      const res = await publishRecord(id);
      setRecord(res.record);
      await load();
    } catch (err) {
      setError(err.message || 'Failed to publish record.');
    } finally {
      setPublishing(false);
    }
  }

  const [downloadingFormat, setDownloadingFormat] = useState('');

  async function handleDownload(format) {
    setDownloadingFormat(format);
    setError('');
    try {
      await downloadQrFile(record.recordId, format);
    } catch (err) {
      setError(err.message || 'Failed to download QR code.');
    } finally {
      setDownloadingFormat('');
    }
  }

  async function handleCopyUrl() {
    const url = qrData?.publicUrl || record?.qrCode?.publicUrl;
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Could not copy to clipboard automatically. Please copy the URL manually.');
    }
  }

  if (loading) {
    return (
      <div className="py-12 text-center text-sm text-stone-500">
        Loading QR manager…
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

  const publicUrl = qrData?.publicUrl || record.qrCode?.publicUrl;

  return (
    <div className="space-y-5">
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
            <h1 className="text-xl font-bold text-stone-900">
              QR Code Manager —{' '}
              <span className="font-mono text-maroon-700">{record.recordId}</span>
            </h1>
            <StatusBadge status={record.publicationStatus} />
          </div>
          <p className="mt-0.5 text-sm text-stone-500">
            {record.personalDetails?.fullName}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link to={`/admin/records/${record.recordId}/edit`} className="btn-secondary">
            Edit Record
          </Link>
          <Link to={`/admin/records/${record.recordId}/preview`} className="btn-secondary">
            Preview Document
          </Link>
        </div>
      </div>

      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 p-3.5 text-sm text-red-800">
          {error}
        </div>
      )}

      {record.publicationStatus !== 'published' && (
        <div className="flex flex-col gap-3 rounded-md border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5 text-xs text-amber-900">
            <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0 text-amber-600" />
            <div>
              <strong>Record is currently {record.publicationStatus}.</strong> Scanning this QR code will show an unavailable notice to public visitors until the record is published.
            </div>
          </div>
          <button
            type="button"
            disabled={publishing}
            onClick={handlePublish}
            className="btn-primary shrink-0 text-xs py-1.5"
          >
            <Globe className="h-3.5 w-3.5" />
            <span>{publishing ? 'Publishing…' : 'Publish Now'}</span>
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Left: QR Code Preview */}
        <div className="admin-card p-6 flex flex-col items-center justify-center text-center">
          {record.qrCode?.generated && qrData?.dataUrl ? (
            <>
              <div className="rounded-md border border-stone-200 bg-white p-4 shadow-sm">
                <img
                  src={qrData.dataUrl}
                  alt={`QR Code for ${record.recordId}`}
                  className="h-60 w-60 object-contain"
                />
              </div>
              <div className="mt-4 text-xs text-stone-500">
                Generated on {formatAdminDateTime(record.qrCode.generatedAt)}
              </div>
              <div className="mt-4 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  disabled={Boolean(downloadingFormat)}
                  onClick={() => handleDownload('png')}
                  className="btn-primary"
                >
                  <Download className="h-4 w-4" />
                  <span>
                    {downloadingFormat === 'png' ? 'Downloading…' : 'Download PNG'}
                  </span>
                </button>
                <button
                  type="button"
                  disabled={Boolean(downloadingFormat)}
                  onClick={() => handleDownload('svg')}
                  className="btn-secondary"
                >
                  <Download className="h-4 w-4" />
                  <span>
                    {downloadingFormat === 'svg' ? 'Downloading…' : 'Download SVG'}
                  </span>
                </button>
              </div>
            </>
          ) : (
            <div className="py-8 space-y-4">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-maroon-50 text-maroon-700">
                <QrCode className="h-8 w-8" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-stone-900">
                  QR Code Not Generated Yet
                </h2>
                <p className="mt-1 max-w-sm text-xs text-stone-500">
                  Generate the permanent unique QR code for this record. Once created, the QR URL never changes when record information is edited.
                </p>
              </div>
              <button
                type="button"
                disabled={generating}
                onClick={handleGenerate}
                className="btn-primary"
              >
                <QrCode className="h-4 w-4" />
                <span>{generating ? 'Generating…' : 'Generate Permanent QR Code'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Right: Public URL & Permanence Details */}
        <div className="admin-card p-6 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-stone-900">
              Permanent Public URL
            </h2>
            <p className="mt-1 text-xs text-stone-500">
              This cryptographically random URL never exposes database IDs or personal details.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={publicUrl || 'Generate QR code to view target URL'}
              className="admin-input font-mono text-xs bg-stone-50"
            />
            <button
              type="button"
              disabled={!publicUrl}
              onClick={handleCopyUrl}
              className="btn-secondary shrink-0"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-600" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>

          {record.publicId && record.publicationStatus === 'published' && (
            <div>
              <a
                href={`/ru/${record.publicId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-maroon-700 hover:underline"
              >
                <span>Open Russian Public Page in New Tab</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          )}

          <div className="border-t border-stone-200 pt-4 space-y-2.5 text-xs text-stone-600">
            <div className="flex items-start gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
              <span>
                <strong>Permanent Mapping:</strong> Editing personal fields or Russian translations will never change or invalidate this QR code.
              </span>
            </div>
            <div className="flex items-start gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
              <span>
                <strong>No Expiry & No External Service:</strong> QR images are generated locally by the backend with zero third-party redirects or scan limits.
              </span>
            </div>
            <div className="flex items-start gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
              <span>
                <strong>Russian-Only Visitor Access:</strong> Public visitors see only the saved Russian record for this single identifier.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
