import React, { useEffect, useState } from 'react';
import { Save, Shield, FileCheck2, Palette, CheckCircle2, AlertCircle } from 'lucide-react';
import { getPortalSettings, updatePortalSettings } from '../../services/settingsService';
import { changeAdminPassword } from '../../services/authService';
import {
  DEFAULT_PORTAL_SETTINGS,
  PERSONAL_FIELD_DEFINITIONS,
} from '../../utils/portalDefaults';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('fields');
  const [settings, setSettings] = useState(DEFAULT_PORTAL_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Password form state
  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [pwSaving, setPwSaving] = useState(false);

  useEffect(() => {
    getPortalSettings()
      .then((res) => {
        if (res.settings) {
          setSettings({
            requiredFields: {
              ...DEFAULT_PORTAL_SETTINGS.requiredFields,
              ...(res.settings.requiredFields || {}),
            },
            branding: {
              ru: {
                ...DEFAULT_PORTAL_SETTINGS.branding.ru,
                ...(res.settings.branding?.ru || {}),
              },
              en: {
                ...DEFAULT_PORTAL_SETTINGS.branding.en,
                ...(res.settings.branding?.en || {}),
              },
            },
          });
        }
      })
      .catch((err) => setError(err.message || 'Failed to load settings.'))
      .finally(() => setLoading(false));
  }, []);

  function toggleRequiredField(key) {
    setSettings((prev) => ({
      ...prev,
      requiredFields: {
        ...prev.requiredFields,
        [key]: !prev.requiredFields[key],
      },
    }));
  }

  function updateBrandingField(lang, field, value) {
    setSettings((prev) => ({
      ...prev,
      branding: {
        ...prev.branding,
        [lang]: {
          ...prev.branding[lang],
          [field]: value,
        },
      },
    }));
  }

  function updateFooterCol(lang, index, prop, value) {
    setSettings((prev) => {
      const nextCols = [...(prev.branding[lang].footerColumns || [])];
      nextCols[index] = { ...(nextCols[index] || {}), [prop]: value };
      return {
        ...prev,
        branding: {
          ...prev.branding,
          [lang]: {
            ...prev.branding[lang],
            footerColumns: nextCols,
          },
        },
      };
    });
  }

  async function handleSaveSettings(e) {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');
    try {
      const res = await updatePortalSettings(settings);
      setSettings(res.settings);
      setMessage('Portal settings saved successfully.');
    } catch (err) {
      setError(err.message || 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  }

  async function handleChangePassword(e) {
    e.preventDefault();
    setMessage('');
    setError('');

    if (!pwForm.currentPassword || !pwForm.newPassword) {
      setError('Please fill in both current and new password.');
      return;
    }
    if (pwForm.newPassword.length < 8) {
      setError('New password must be at least 8 characters long.');
      return;
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    setPwSaving(true);
    try {
      await changeAdminPassword(pwForm.currentPassword, pwForm.newPassword);
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setMessage('Administrator password updated successfully.');
    } catch (err) {
      setError(err.message || 'Failed to change administrator password.');
    } finally {
      setPwSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="py-12 text-center text-sm text-stone-500">
        Loading settings…
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-stone-900">Portal Settings</h1>
        <p className="text-sm text-stone-500">
          Configure field validation rules, client-approved document notices, and single administrator security.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-stone-200 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('fields')}
          className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-semibold ${
            activeTab === 'fields'
              ? 'bg-maroon-700 text-white'
              : 'bg-white border border-stone-300 text-stone-700 hover:bg-stone-50'
          }`}
        >
          <FileCheck2 className="h-4 w-4" />
          <span>Required / Optional Fields</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('branding')}
          className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-semibold ${
            activeTab === 'branding'
              ? 'bg-maroon-700 text-white'
              : 'bg-white border border-stone-300 text-stone-700 hover:bg-stone-50'
          }`}
        >
          <Palette className="h-4 w-4" />
          <span>Document Branding & Notices</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('security')}
          className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-semibold ${
            activeTab === 'security'
              ? 'bg-maroon-700 text-white'
              : 'bg-white border border-stone-300 text-stone-700 hover:bg-stone-50'
          }`}
        >
          <Shield className="h-4 w-4" />
          <span>Admin Password</span>
        </button>
      </div>

      {message && (
        <div className="flex items-start gap-2 rounded-md border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3.5 text-sm text-red-800">
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {activeTab === 'fields' && (
        <form onSubmit={handleSaveSettings} className="admin-card p-6 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-stone-900">
              Configurable Field Validation Rules
            </h2>
            <p className="mt-0.5 text-xs text-stone-500">
              Choose which of the 10 individual information fields are required when saving or publishing a complete record.
            </p>
          </div>

          <div className="divide-y divide-stone-200 border border-stone-200 rounded-md">
            {PERSONAL_FIELD_DEFINITIONS.map((field, index) => (
              <label
                key={field.key}
                className="flex items-center justify-between px-4 py-3 hover:bg-stone-50 cursor-pointer"
              >
                <div>
                  <div className="text-sm font-medium text-stone-800">
                    {index + 1}. {field.label}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-stone-500">
                    {settings.requiredFields[field.key] ? 'Required' : 'Optional'}
                  </span>
                  <input
                    type="checkbox"
                    checked={Boolean(settings.requiredFields[field.key])}
                    onChange={() => toggleRequiredField(field.key)}
                    className="h-4 w-4 rounded border-stone-300 text-maroon-700 focus:ring-maroon-700"
                  />
                </div>
              </label>
            ))}
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={saving} className="btn-primary">
              <Save className="h-4 w-4" />
              <span>{saving ? 'Saving…' : 'Save Field Settings'}</span>
            </button>
          </div>
        </form>
      )}

      {activeTab === 'branding' && (
        <form onSubmit={handleSaveSettings} className="space-y-6">
          {['ru', 'en'].map((lang) => (
            <div key={lang} className="admin-card p-6 space-y-4">
              <div className="border-b border-stone-200 pb-3">
                <h2 className="text-base font-semibold text-stone-900">
                  {lang === 'ru'
                    ? 'Russian Public Document Notices (Live QR Page)'
                    : 'English Preview Notices (Admin Reference Preview)'}
                </h2>
                <p className="mt-0.5 text-xs text-stone-500">
                  Only use client-authorized private portal branding and notices. Do not include government seals or official state certification claims.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="admin-label">Brand Title</label>
                  <input
                    type="text"
                    value={settings.branding[lang].brandTitle}
                    onChange={(e) =>
                      updateBrandingField(lang, 'brandTitle', e.target.value)
                    }
                    className="admin-input"
                  />
                </div>
                <div>
                  <label className="admin-label">Brand Subtitle</label>
                  <input
                    type="text"
                    value={settings.branding[lang].brandSubtitle}
                    onChange={(e) =>
                      updateBrandingField(lang, 'brandSubtitle', e.target.value)
                    }
                    className="admin-input"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="admin-label">Top-Right Header Title</label>
                  <input
                    type="text"
                    value={settings.branding[lang].headerPortalName}
                    onChange={(e) =>
                      updateBrandingField(lang, 'headerPortalName', e.target.value)
                    }
                    className="admin-input"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="admin-label">
                    Maroon Legal / Reference Notice Banner
                  </label>
                  <textarea
                    rows={3}
                    value={settings.branding[lang].legalNoticeBanner}
                    onChange={(e) =>
                      updateBrandingField(lang, 'legalNoticeBanner', e.target.value)
                    }
                    className="admin-input"
                  />
                </div>
                <div>
                  <label className="admin-label">Info Section Heading (Left)</label>
                  <input
                    type="text"
                    value={settings.branding[lang].infoLeftTitle}
                    onChange={(e) =>
                      updateBrandingField(lang, 'infoLeftTitle', e.target.value)
                    }
                    className="admin-input"
                  />
                </div>
                <div>
                  <label className="admin-label">Info Section Subtitle (Left)</label>
                  <input
                    type="text"
                    value={settings.branding[lang].infoLeftText}
                    onChange={(e) =>
                      updateBrandingField(lang, 'infoLeftText', e.target.value)
                    }
                    className="admin-input"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="admin-label">
                    Info Section Operator Details (Right, line breaks preserved)
                  </label>
                  <textarea
                    rows={3}
                    value={settings.branding[lang].infoRightText}
                    onChange={(e) =>
                      updateBrandingField(lang, 'infoRightText', e.target.value)
                    }
                    className="admin-input"
                  />
                </div>
                <div>
                  <label className="admin-label">Attention Heading</label>
                  <input
                    type="text"
                    value={settings.branding[lang].attentionTitle}
                    onChange={(e) =>
                      updateBrandingField(lang, 'attentionTitle', e.target.value)
                    }
                    className="admin-input"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="admin-label">Attention Body Notice</label>
                  <textarea
                    rows={3}
                    value={settings.branding[lang].attentionBody}
                    onChange={(e) =>
                      updateBrandingField(lang, 'attentionBody', e.target.value)
                    }
                    className="admin-input"
                  />
                </div>
              </div>

              <div className="pt-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-3">
                  Footer Maroon Bar (4 Columns)
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {(settings.branding[lang].footerColumns || []).map((col, idx) => (
                    <div
                      key={idx}
                      className="rounded border border-stone-200 bg-stone-50 p-3 space-y-2"
                    >
                      <input
                        type="text"
                        value={col.title || ''}
                        onChange={(e) =>
                          updateFooterCol(lang, idx, 'title', e.target.value)
                        }
                        placeholder="Title"
                        className="admin-input text-xs"
                      />
                      <input
                        type="text"
                        value={col.description || ''}
                        onChange={(e) =>
                          updateFooterCol(lang, idx, 'description', e.target.value)
                        }
                        placeholder="Description"
                        className="admin-input text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}

          <div className="flex justify-end">
            <button type="submit" disabled={saving} className="btn-primary">
              <Save className="h-4 w-4" />
              <span>{saving ? 'Saving…' : 'Save Document Branding'}</span>
            </button>
          </div>
        </form>
      )}

      {activeTab === 'security' && (
        <form onSubmit={handleChangePassword} className="admin-card max-w-lg p-6 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-stone-900">
              Update Single Administrator Password
            </h2>
            <p className="mt-0.5 text-xs text-stone-500">
              There is only one fixed administrator account. Changing your password invalidates any older sessions.
            </p>
          </div>

          <div>
            <label htmlFor="currentPassword" className="admin-label">
              Current Password
            </label>
            <input
              id="currentPassword"
              type="password"
              value={pwForm.currentPassword}
              onChange={(e) =>
                setPwForm((p) => ({ ...p, currentPassword: e.target.value }))
              }
              className="admin-input"
            />
          </div>

          <div>
            <label htmlFor="newPassword" className="admin-label">
              New Password (minimum 8 characters)
            </label>
            <input
              id="newPassword"
              type="password"
              value={pwForm.newPassword}
              onChange={(e) =>
                setPwForm((p) => ({ ...p, newPassword: e.target.value }))
              }
              className="admin-input"
            />
          </div>

          <div>
            <label htmlFor="confirmPassword" className="admin-label">
              Confirm New Password
            </label>
            <input
              id="confirmPassword"
              type="password"
              value={pwForm.confirmPassword}
              onChange={(e) =>
                setPwForm((p) => ({ ...p, confirmPassword: e.target.value }))
              }
              className="admin-input"
            />
          </div>

          <button type="submit" disabled={pwSaving} className="btn-primary">
            <Save className="h-4 w-4" />
            <span>{pwSaving ? 'Updating…' : 'Update Password'}</span>
          </button>
        </form>
      )}
    </div>
  );
}
