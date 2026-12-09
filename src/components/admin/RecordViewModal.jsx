import React from 'react';
import { Link } from 'react-router-dom';
import { X, Eye, Edit, QrCode } from 'lucide-react';
import { formatDocumentDate, formatAdminDateTime } from '../../utils/formatters';
import StatusBadge from './StatusBadge';

export default function RecordViewModal({ record, onClose }) {
  if (!record) return null;

  const pd = record.personalDetails || {};
  const ru = record.translations?.ru || {};

  const rows = [
    { label: '1. Last name, first name, patronymic', en: pd.fullName, ru: ru.fullName },
    {
      label: '2. Date of birth',
      en: formatDocumentDate(pd.dateOfBirth, 'en'),
      ru: formatDocumentDate(pd.dateOfBirth, 'ru'),
    },
    { label: '3. Place of birth', en: pd.placeOfBirth, ru: ru.placeOfBirth },
    { label: '4. Gender', en: pd.gender, ru: ru.gender },
    { label: '5. Citizenship', en: pd.citizenship, ru: ru.citizenship },
    { label: '6. Foreign passport number', en: pd.foreignPassportNumber, ru: pd.foreignPassportNumber },
    { label: '7. Residence address', en: pd.residenceAddress, ru: ru.residenceAddress },
    {
      label: '8. Registration period from',
      en: formatDocumentDate(pd.registrationPeriodFrom, 'en'),
      ru: formatDocumentDate(pd.registrationPeriodFrom, 'ru'),
    },
    {
      label: '9. Registration deadline',
      en: formatDocumentDate(pd.registrationDeadline, 'en'),
      ru: formatDocumentDate(pd.registrationDeadline, 'ru'),
    },
    { label: '10. Notification registration number', en: pd.notificationNumber, ru: pd.notificationNumber },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-md border border-stone-200 bg-white shadow-xl">
        <div className="sticky top-0 flex items-center justify-between border-b border-stone-200 bg-white px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="font-mono text-sm font-bold text-maroon-700">
              {record.recordId}
            </span>
            <StatusBadge status={record.publicationStatus} />
            <StatusBadge
              status={record.translations?.reviewed ? 'reviewed' : 'needs_review'}
            />
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-stone-400 hover:text-stone-700"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-1 gap-3 rounded-md border border-stone-200 bg-stone-50 p-4 text-xs sm:grid-cols-3">
            <div>
              <span className="text-stone-500">Created:</span>{' '}
              <span className="font-medium text-stone-800">
                {formatAdminDateTime(record.createdAt)}
              </span>
            </div>
            <div>
              <span className="text-stone-500">Updated:</span>{' '}
              <span className="font-medium text-stone-800">
                {formatAdminDateTime(record.updatedAt)}
              </span>
            </div>
            <div>
              <span className="text-stone-500">PIN Protection:</span>{' '}
              <span className="font-medium text-stone-800">
                {record.accessProtection?.enabled ? 'Enabled' : 'Disabled'}
              </span>
            </div>
          </div>

          <div className="overflow-hidden rounded-md border border-stone-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-100 text-stone-600 uppercase">
                <tr>
                  <th className="px-4 py-2.5 w-1/3">Field</th>
                  <th className="px-4 py-2.5 w-1/3">English Value</th>
                  <th className="px-4 py-2.5 w-1/3">Saved Russian Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {rows.map((row) => (
                  <tr key={row.label}>
                    <td className="px-4 py-2.5 font-medium text-stone-700">
                      {row.label}
                    </td>
                    <td className="px-4 py-2.5 text-stone-900">{row.en || '—'}</td>
                    <td className="px-4 py-2.5 text-stone-900">{row.ru || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-stone-200 bg-stone-50 px-6 py-3.5">
          <Link
            to={`/admin/records/${record.recordId}/edit`}
            className="btn-secondary"
          >
            <Edit className="h-4 w-4" />
            <span>Edit</span>
          </Link>
          <Link
            to={`/admin/records/${record.recordId}/preview`}
            className="btn-secondary"
          >
            <Eye className="h-4 w-4" />
            <span>Preview</span>
          </Link>
          <Link
            to={`/admin/records/${record.recordId}/qr`}
            className="btn-primary"
          >
            <QrCode className="h-4 w-4" />
            <span>Manage QR</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
