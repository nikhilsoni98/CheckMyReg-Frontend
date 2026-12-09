import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import RecordForm from '../../components/admin/RecordForm';
import { createRecord, publishRecord } from '../../services/recordsService';
import { getPortalSettings } from '../../services/settingsService';
import { DEFAULT_PORTAL_SETTINGS } from '../../utils/portalDefaults';

export default function RecordNewPage() {
  const navigate = useNavigate();
  const [requiredFields, setRequiredFields] = useState(
    DEFAULT_PORTAL_SETTINGS.requiredFields
  );
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    getPortalSettings()
      .then((res) => {
        if (res.settings?.requiredFields) {
          setRequiredFields(res.settings.requiredFields);
        }
      })
      .catch(() => {});
  }, []);

  async function handleSubmit(payload) {
    setSubmitting(true);
    setServerError('');

    try {
      const created = await createRecord({
        personalDetails: payload.personalDetails,
        translations: payload.translations,
        translationReviewed: payload.translationReviewed,
        accessProtection: payload.accessProtection,
        isDraft: payload.actionType === 'draft',
      });

      const recordId = created.record.recordId;

      if (payload.actionType === 'publish') {
        await publishRecord(recordId);
        navigate(`/admin/records/${recordId}/qr`, { replace: true });
        return;
      }

      if (payload.actionType === 'preview') {
        navigate(`/admin/records/${recordId}/preview`, { replace: true });
        return;
      }

      navigate(`/admin/records/${recordId}/edit`, { replace: true });
    } catch (err) {
      setServerError(err.message || 'Failed to save record.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <Link
            to="/admin/records"
            className="mb-1 inline-flex items-center gap-1 text-xs font-medium text-stone-500 hover:text-stone-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to All Records</span>
          </Link>
          <h1 className="text-xl font-bold text-stone-900">Add New Record</h1>
        </div>
      </div>

      <RecordForm
        mode="create"
        requiredFields={requiredFields}
        submitting={submitting}
        serverError={serverError}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
