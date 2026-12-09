import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Eye, QrCode } from 'lucide-react';
import RecordForm from '../../components/admin/RecordForm';
import StatusBadge from '../../components/admin/StatusBadge';
import {
  getRecordById,
  updateRecord,
  publishRecord,
} from '../../services/recordsService';
import { getPortalSettings } from '../../services/settingsService';
import { DEFAULT_PORTAL_SETTINGS } from '../../utils/portalDefaults';
import { toDateInputValue } from '../../utils/formatters';

export default function RecordEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [record, setRecord] = useState(null);
  const [requiredFields, setRequiredFields] = useState(
    DEFAULT_PORTAL_SETTINGS.requiredFields
  );
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [saveNotice, setSaveNotice] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setServerError('');
      try {
        const [recRes, setRes] = await Promise.all([
          getRecordById(id),
          getPortalSettings().catch(() => null),
        ]);
        if (!active) return;
        setRecord(recRes.record);
        if (setRes?.settings?.requiredFields) {
          setRequiredFields(setRes.settings.requiredFields);
        }
      } catch (err) {
        if (active) setServerError(err.message || 'Failed to load record.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id]);

  async function handleSubmit(payload) {
    setSubmitting(true);
    setServerError('');
    setSaveNotice('');

    try {
      const updated = await updateRecord(id, {
        personalDetails: payload.personalDetails,
        translations: payload.translations,
        translationReviewed: payload.translationReviewed,
        accessProtection: payload.accessProtection,
        isDraft: payload.actionType === 'draft',
      });

      setRecord(updated.record);

      if (payload.actionType === 'publish') {
        const pubRes = await publishRecord(updated.record.recordId);
        setRecord(pubRes.record);
        setSaveNotice('Record updated and published. Existing permanent QR code remains unchanged.');
        return;
      }

      if (payload.actionType === 'preview') {
        navigate(`/admin/records/${updated.record.recordId}/preview`);
        return;
      }

      setSaveNotice('Record changes saved successfully. Existing permanent QR code remains unchanged.');
    } catch (err) {
      setServerError(err.message || 'Failed to update record.');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="py-12 text-center text-sm text-stone-500">
        Loading record…
      </div>
    );
  }

  if (!record) {
    return (
      <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">
        {serverError || 'Record not found.'}
      </div>
    );
  }

  const pd = record.personalDetails || {};
  const initialValues = {
    fullName: pd.fullName || '',
    dateOfBirth: toDateInputValue(pd.dateOfBirth),
    placeOfBirth: pd.placeOfBirth || '',
    gender: pd.gender || '',
    citizenship: pd.citizenship || '',
    foreignPassportNumber: pd.foreignPassportNumber || '',
    residenceAddress: pd.residenceAddress || '',
    registrationPeriodFrom: toDateInputValue(pd.registrationPeriodFrom),
    registrationDeadline: toDateInputValue(pd.registrationDeadline),
    notificationNumber: pd.notificationNumber || '',
  };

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
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold text-stone-900">
              Edit Record{' '}
              <span className="font-mono text-maroon-700">{record.recordId}</span>
            </h1>
            <StatusBadge status={record.publicationStatus} />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to={`/admin/records/${record.recordId}/preview`}
            className="btn-secondary"
          >
            <Eye className="h-4 w-4" />
            <span>Preview</span>
          </Link>
          <Link
            to={`/admin/records/${record.recordId}/qr`}
            className="btn-secondary"
          >
            <QrCode className="h-4 w-4 text-maroon-700" />
            <span>QR Code</span>
          </Link>
        </div>
      </div>

      {saveNotice && (
        <div className="rounded-md border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800">
          {saveNotice}
        </div>
      )}

      <RecordForm
        key={record.updatedAt}
        mode="edit"
        initialValues={initialValues}
        initialTranslations={record.translations?.ru}
        initialReviewed={record.translations?.reviewed}
        initialPinEnabled={record.accessProtection?.enabled}
        requiredFields={requiredFields}
        submitting={submitting}
        serverError={serverError}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
