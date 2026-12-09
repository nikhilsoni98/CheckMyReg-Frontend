import React, { useState } from 'react';
import { Languages, Lock, AlertCircle, CheckCircle2, BookOpen } from 'lucide-react';
import { validateRecordForm } from '../../utils/validation';
import { generateTranslationPreview } from '../../services/recordsService';
import { formatDocumentDate } from '../../utils/formatters';
import {
  translateCitizenshipToRu,
  translateGenderToRu,
} from '../../i18n/translationDictionary';

const ADDRESS_SNIPPETS = ['г.', 'ул.', 'пр-т', 'д.', 'корп.', 'стр.', 'кв.', 'комн.'];

export default function RecordForm({
  initialValues,
  initialTranslations,
  initialReviewed = false,
  initialPinEnabled = false,
  requiredFields = {},
  mode = 'create',
  submitting = false,
  serverError = '',
  onSubmit,
}) {
  const [form, setForm] = useState({
    fullName: initialValues?.fullName || '',
    dateOfBirth: initialValues?.dateOfBirth || '',
    placeOfBirth: initialValues?.placeOfBirth || '',
    gender: initialValues?.gender || '',
    citizenship: initialValues?.citizenship || '',
    foreignPassportNumber: initialValues?.foreignPassportNumber || '',
    residenceAddress: initialValues?.residenceAddress || '',
    registrationPeriodFrom: initialValues?.registrationPeriodFrom || '',
    registrationDeadline: initialValues?.registrationDeadline || '',
    notificationNumber: initialValues?.notificationNumber || '',
    pinEnabled: Boolean(initialPinEnabled),
    pinCode: '',
  });

  const [ruTranslations, setRuTranslations] = useState({
    fullName: initialValues?.fullName || initialTranslations?.fullName || '',
    placeOfBirth: initialTranslations?.placeOfBirth || '',
    gender: initialTranslations?.gender || '',
    citizenship: initialTranslations?.citizenship || '',
    residenceAddress: initialTranslations?.residenceAddress || '',
  });

  const [translationReviewed, setTranslationReviewed] = useState(Boolean(initialReviewed));
  const [translating, setTranslating] = useState(false);
  const [translationMsg, setTranslationMsg] = useState('');
  const [errors, setErrors] = useState({});

  function updateField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));

    // Keep personal name preserved verbatim and apply dictionary mappings for gender/citizenship
    if (name === 'fullName') {
      setRuTranslations((prev) => ({ ...prev, fullName: value }));
    } else if (name === 'gender') {
      setRuTranslations((prev) => ({
        ...prev,
        gender: translateGenderToRu(value),
      }));
    } else if (name === 'citizenship') {
      setRuTranslations((prev) => ({
        ...prev,
        citizenship: translateCitizenshipToRu(value),
      }));
    }

    if (
      ['fullName', 'placeOfBirth', 'gender', 'citizenship', 'residenceAddress'].includes(name)
    ) {
      setTranslationReviewed(false);
    }
  }

  function updateRuField(name, value) {
    setRuTranslations((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, translation: undefined }));
  }

  function insertAddressSnippet(snippet) {
    setRuTranslations((prev) => {
      const base = prev.residenceAddress || '';
      const sep = base && !base.endsWith(' ') ? ' ' : '';
      return { ...prev, residenceAddress: `${base}${sep}${snippet} ` };
    });
  }

  async function handleGenerateTranslation() {
    setTranslating(true);
    setTranslationMsg('');
    setErrors((prev) => ({ ...prev, translation: undefined }));

    try {
      const res = await generateTranslationPreview(
        {
          fullName: form.fullName,
          placeOfBirth: form.placeOfBirth,
          gender: form.gender,
          citizenship: form.citizenship,
          residenceAddress: form.residenceAddress,
        },
        {
          placeOfBirth: ruTranslations.placeOfBirth,
          residenceAddress: ruTranslations.residenceAddress,
        }
      );
      setRuTranslations(res.translations.ru);
      setTranslationReviewed(false);
      setTranslationMsg(
        'Dictionary mappings applied. Personal names and identifiers remain preserved verbatim. Enter or refine Russian text for Place of Birth and Residence Address manually if needed.'
      );
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        translation: err.message || 'Failed to apply Russian dictionary mappings.',
      }));
    } finally {
      setTranslating(false);
    }
  }

  function handleAction(actionType) {
    const isDraft = actionType === 'draft';
    const nextErrors = validateRecordForm(form, requiredFields, { isDraft });

    if (actionType === 'publish') {
      if (!translationReviewed) {
        nextErrors.translation =
          'You must review and confirm the Russian translation before publishing.';
      }
      if (requiredFields.fullName && !form.fullName.trim()) {
        nextErrors.translation = 'Personal name is required before publishing.';
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSubmit({
      actionType,
      personalDetails: {
        fullName: form.fullName.trim(),
        dateOfBirth: form.dateOfBirth || null,
        placeOfBirth: form.placeOfBirth.trim(),
        gender: form.gender,
        citizenship: form.citizenship.trim(),
        foreignPassportNumber: form.foreignPassportNumber.trim(),
        residenceAddress: form.residenceAddress.trim(),
        registrationPeriodFrom: form.registrationPeriodFrom || null,
        registrationDeadline: form.registrationDeadline || null,
        notificationNumber: form.notificationNumber.trim(),
      },
      translations: {
        ru: {
          fullName: form.fullName.trim(),
          placeOfBirth: ruTranslations.placeOfBirth.trim(),
          gender: ruTranslations.gender.trim(),
          citizenship: ruTranslations.citizenship.trim(),
          residenceAddress: ruTranslations.residenceAddress.trim(),
        },
      },
      translationReviewed,
      accessProtection: {
        enabled: form.pinEnabled,
        pinCode: form.pinCode.trim() || undefined,
      },
    });
  }

  const reqMark = (key) =>
    requiredFields[key] ? <span className="text-red-600 ml-0.5">*</span> : null;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleAction('save');
      }}
      className="space-y-6"
      noValidate
    >
      {serverError && (
        <div className="flex items-start gap-2.5 rounded-md border border-red-200 bg-red-50 p-3.5 text-sm text-red-800">
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
          <span>{serverError}</span>
        </div>
      )}

      {/* Section 1: Exact 10 Personal Information Fields */}
      <div className="admin-card p-5 sm:p-6">
        <div className="border-b border-stone-200 pb-3 mb-5">
          <h2 className="text-base font-semibold text-stone-900">
            Individual Information (10 Required Document Fields)
          </h2>
          <p className="mt-0.5 text-xs text-stone-500">
            Enter original individual details in English. Required fields are configured in Settings.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* 1. Full Name */}
          <div className="md:col-span-2">
            <label htmlFor="fullName" className="admin-label">
              1. Last name, first name, patronymic{reqMark('fullName')}
            </label>
            <input
              id="fullName"
              type="text"
              value={form.fullName}
              onChange={(e) => updateField('fullName', e.target.value)}
              placeholder="e.g. JAGDISH KUMAR"
              className="admin-input"
            />
            {errors.fullName && (
              <p className="mt-1 text-xs text-red-600">{errors.fullName}</p>
            )}
          </div>

          {/* 2. Date of birth */}
          <div>
            <label htmlFor="dateOfBirth" className="admin-label">
              2. Date of birth{reqMark('dateOfBirth')}
            </label>
            <input
              id="dateOfBirth"
              type="date"
              value={form.dateOfBirth}
              onChange={(e) => updateField('dateOfBirth', e.target.value)}
              className="admin-input"
            />
            {errors.dateOfBirth && (
              <p className="mt-1 text-xs text-red-600">{errors.dateOfBirth}</p>
            )}
          </div>

          {/* 3. Place of birth */}
          <div>
            <label htmlFor="placeOfBirth" className="admin-label">
              3. Place of birth{reqMark('placeOfBirth')}
            </label>
            <input
              id="placeOfBirth"
              type="text"
              value={form.placeOfBirth}
              onChange={(e) => updateField('placeOfBirth', e.target.value)}
              placeholder="e.g. INDIA"
              className="admin-input"
            />
            {errors.placeOfBirth && (
              <p className="mt-1 text-xs text-red-600">{errors.placeOfBirth}</p>
            )}
          </div>

          {/* 4. Gender */}
          <div>
            <label htmlFor="gender" className="admin-label">
              4. Gender{reqMark('gender')}
            </label>
            <select
              id="gender"
              value={form.gender}
              onChange={(e) => updateField('gender', e.target.value)}
              className="admin-input"
            >
              <option value="">Select gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
            {errors.gender && (
              <p className="mt-1 text-xs text-red-600">{errors.gender}</p>
            )}
          </div>

          {/* 5. Citizenship */}
          <div>
            <label htmlFor="citizenship" className="admin-label">
              5. Citizenship{reqMark('citizenship')}
            </label>
            <input
              id="citizenship"
              type="text"
              value={form.citizenship}
              onChange={(e) => updateField('citizenship', e.target.value)}
              placeholder="e.g. INDIA"
              className="admin-input"
            />
            {errors.citizenship && (
              <p className="mt-1 text-xs text-red-600">{errors.citizenship}</p>
            )}
          </div>

          {/* 6. Foreign passport number */}
          <div>
            <label htmlFor="foreignPassportNumber" className="admin-label">
              6. Foreign passport number{reqMark('foreignPassportNumber')}
            </label>
            <input
              id="foreignPassportNumber"
              type="text"
              value={form.foreignPassportNumber}
              onChange={(e) => updateField('foreignPassportNumber', e.target.value)}
              placeholder="e.g. AW496717"
              className="admin-input font-mono"
            />
            {errors.foreignPassportNumber && (
              <p className="mt-1 text-xs text-red-600">
                {errors.foreignPassportNumber}
              </p>
            )}
          </div>

          {/* 10. Notification registration number */}
          <div>
            <label htmlFor="notificationNumber" className="admin-label">
              10. Notification registration number{reqMark('notificationNumber')}
            </label>
            <input
              id="notificationNumber"
              type="text"
              value={form.notificationNumber}
              onChange={(e) => updateField('notificationNumber', e.target.value)}
              placeholder="e.g. 01/700-075/25/609633"
              className="admin-input font-mono"
            />
            {errors.notificationNumber && (
              <p className="mt-1 text-xs text-red-600">
                {errors.notificationNumber}
              </p>
            )}
          </div>

          {/* 7. Residence address */}
          <div className="md:col-span-2">
            <label htmlFor="residenceAddress" className="admin-label">
              7. Residence address{reqMark('residenceAddress')}
            </label>
            <textarea
              id="residenceAddress"
              rows={2}
              value={form.residenceAddress}
              onChange={(e) => updateField('residenceAddress', e.target.value)}
              placeholder="e.g. MOSCOW, GAGARINA STREET, HOUSE 27, Apt. ROOM 302"
              className="admin-input"
            />
            {errors.residenceAddress && (
              <p className="mt-1 text-xs text-red-600">{errors.residenceAddress}</p>
            )}
          </div>

          {/* 8. Registration period from */}
          <div>
            <label htmlFor="registrationPeriodFrom" className="admin-label">
              8. Registration period from{reqMark('registrationPeriodFrom')}
            </label>
            <input
              id="registrationPeriodFrom"
              type="date"
              value={form.registrationPeriodFrom}
              onChange={(e) => updateField('registrationPeriodFrom', e.target.value)}
              className="admin-input"
            />
            {errors.registrationPeriodFrom && (
              <p className="mt-1 text-xs text-red-600">
                {errors.registrationPeriodFrom}
              </p>
            )}
          </div>

          {/* 9. Registration deadline */}
          <div>
            <label htmlFor="registrationDeadline" className="admin-label">
              9. Registration deadline{reqMark('registrationDeadline')}
            </label>
            <input
              id="registrationDeadline"
              type="date"
              value={form.registrationDeadline}
              onChange={(e) => updateField('registrationDeadline', e.target.value)}
              className="admin-input"
            />
            {errors.registrationDeadline && (
              <p className="mt-1 text-xs text-red-600">
                {errors.registrationDeadline}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Section 2: Russian Translation Review */}
      <div className="admin-card p-5 sm:p-6">
        <div className="flex flex-col gap-3 border-b border-stone-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Languages className="h-4 w-4 text-maroon-700" />
              <h2 className="text-base font-semibold text-stone-900">
                Russian Dictionary Mapping &amp; Manual Review
              </h2>
            </div>
            <p className="mt-0.5 text-xs text-stone-500">
              Uses the built-in English-to-Russian dictionary for gender and common citizenship values. Original personal names, passport numbers, notification numbers, and dates are preserved untouched. Enter or edit Russian values manually for free-text fields.
            </p>
          </div>
          <button
            type="button"
            onClick={handleGenerateTranslation}
            disabled={translating || submitting}
            className="btn-secondary shrink-0"
          >
            <BookOpen className="h-4 w-4 text-maroon-700" />
            <span>{translating ? 'Applying…' : 'Apply Russian Dictionary'}</span>
          </button>
        </div>

        {translationMsg && (
          <div className="mt-4 flex items-start gap-2 rounded-md border border-sky-200 bg-sky-50 p-3 text-xs text-sky-900">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-sky-700" />
            <span>{translationMsg}</span>
          </div>
        )}

        {errors.translation && (
          <div className="mt-4 flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-800">
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
            <span>{errors.translation}</span>
          </div>
        )}

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label htmlFor="ruFullName" className="admin-label">
              Preserved: Last name, first name, patronymic (original name kept unchanged)
            </label>
            <input
              id="ruFullName"
              type="text"
              readOnly
              value={form.fullName}
              placeholder="Original personal name is preserved automatically"
              className="admin-input bg-stone-50"
            />
          </div>

          <div>
            <label htmlFor="ruPlaceOfBirth" className="admin-label">
              Russian: Place of birth (manual entry / dictionary)
            </label>
            <input
              id="ruPlaceOfBirth"
              type="text"
              value={ruTranslations.placeOfBirth}
              onChange={(e) => updateRuField('placeOfBirth', e.target.value)}
              placeholder="Enter Russian place of birth (e.g. ИНДИЯ)"
              className="admin-input"
            />
          </div>

          <div>
            <label htmlFor="ruGender" className="admin-label">
              Russian: Gender (dictionary mapped)
            </label>
            <input
              id="ruGender"
              type="text"
              value={ruTranslations.gender}
              onChange={(e) => updateRuField('gender', e.target.value)}
              placeholder="Мужской / Женский"
              className="admin-input"
            />
          </div>

          <div>
            <label htmlFor="ruCitizenship" className="admin-label">
              Russian: Citizenship (dictionary mapped / editable)
            </label>
            <input
              id="ruCitizenship"
              type="text"
              value={ruTranslations.citizenship}
              onChange={(e) => updateRuField('citizenship', e.target.value)}
              placeholder="e.g. ИНДИЯ"
              className="admin-input"
            />
          </div>

          <div>
            <label className="admin-label">Preserved Identifiers &amp; Russian Locale Dates (ru-RU)</label>
            <div className="rounded-md border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-stone-600 space-y-0.5">
              <div>DOB: {formatDocumentDate(form.dateOfBirth, 'ru')}</div>
              <div>Passport: {form.foreignPassportNumber || '—'}</div>
              <div>Notification: {form.notificationNumber || '—'}</div>
            </div>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="ruResidenceAddress" className="admin-label">
              Russian: Residence address (manual entry / edit)
            </label>
            <textarea
              id="ruResidenceAddress"
              rows={2}
              value={ruTranslations.residenceAddress}
              onChange={(e) => updateRuField('residenceAddress', e.target.value)}
              placeholder="Enter or edit Russian residence address (e.g. МОСКВА, УЛ. ГАГАРИНА, Д. 27, КВ. КОМН. 302)"
              className="admin-input"
            />
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-stone-500">Quick Russian abbreviations:</span>
              {ADDRESS_SNIPPETS.map((snippet) => (
                <button
                  key={snippet}
                  type="button"
                  onClick={() => insertAddressSnippet(snippet)}
                  className="rounded border border-stone-200 bg-stone-50 px-2 py-0.5 text-[11px] font-medium text-stone-700 hover:bg-stone-100"
                >
                  {snippet}
                </button>
              ))}
            </div>
          </div>
        </div>

        <label className="mt-4 flex items-start gap-2.5 rounded-md border border-stone-200 bg-stone-50 p-3 cursor-pointer">
          <input
            type="checkbox"
            checked={translationReviewed}
            onChange={(e) => {
              setTranslationReviewed(e.target.checked);
              setErrors((prev) => ({ ...prev, translation: undefined }));
            }}
            className="mt-0.5 h-4 w-4 rounded border-stone-300 text-maroon-700 focus:ring-maroon-700"
          />
          <span className="text-xs text-stone-700">
            <strong className="font-semibold text-stone-900">
              I have reviewed and verified the Russian translation
            </strong>{' '}
            (names, numbers, and dates remain unchanged and accurate). Required prior to publishing.
          </span>
        </label>
      </div>

      {/* Section 3: Optional PIN Protection */}
      <div className="admin-card p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-2.5">
            <Lock className="h-4 w-4 mt-0.5 text-maroon-700 shrink-0" />
            <div>
              <h2 className="text-sm font-semibold text-stone-900">
                Optional PIN Access Protection
              </h2>
              <p className="text-xs text-stone-500">
                Require QR visitors to enter a 4–8 digit PIN before viewing this private record.
              </p>
            </div>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.pinEnabled}
              onChange={(e) => updateField('pinEnabled', e.target.checked)}
              className="h-4 w-4 rounded border-stone-300 text-maroon-700 focus:ring-maroon-700"
            />
            <span>Enable PIN</span>
          </label>
        </div>

        {form.pinEnabled && (
          <div className="mt-4 max-w-xs">
            <label htmlFor="pinCode" className="admin-label">
              {initialPinEnabled
                ? 'New Access PIN (leave blank to keep existing PIN)'
                : 'Access PIN (4–8 digits)'}
            </label>
            <input
              id="pinCode"
              type="password"
              inputMode="numeric"
              value={form.pinCode}
              onChange={(e) => updateField('pinCode', e.target.value)}
              placeholder="e.g. 4829"
              className="admin-input font-mono"
            />
            {errors.pinCode && (
              <p className="mt-1 text-xs text-red-600">{errors.pinCode}</p>
            )}
          </div>
        )}
      </div>

      {/* Form Action Bar */}
      <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={() => handleAction('draft')}
          disabled={submitting}
          className="btn-secondary"
        >
          Save as Draft
        </button>

        <button
          type="button"
          onClick={() => handleAction('save')}
          disabled={submitting}
          className="btn-secondary"
        >
          {mode === 'edit' ? 'Save Changes' : 'Save & Continue'}
        </button>

        <button
          type="button"
          onClick={() => handleAction('preview')}
          disabled={submitting}
          className="btn-secondary"
        >
          Save & Preview
        </button>

        <button
          type="button"
          onClick={() => handleAction('publish')}
          disabled={submitting}
          className="btn-primary"
        >
          {submitting ? 'Saving…' : 'Save & Publish'}
        </button>
      </div>
    </form>
  );
}
