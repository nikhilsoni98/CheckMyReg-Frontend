import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import DocumentView from '../../components/document/DocumentView';
import PublicErrorPage from './PublicErrorPage';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import {
  DEFAULT_DOCUMENT_BRANDING,
  PUBLIC_STATIC_TEXT_RU,
} from '../../i18n/translationDictionary';
import { fetchPublicRecord, unlockPublicRecord } from '../../services/recordsService';
import '../../styles/document.css';

export default function PublicRecordPage() {
  const { uniqueId } = useParams();
  const [state, setState] = useState({
    loading: true,
    errorType: null,
    requiresPin: false,
    record: null,
    branding: null,
  });
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [submittingPin, setSubmittingPin] = useState(false);

  const ruText = PUBLIC_STATIC_TEXT_RU;
  const brand = {
    ...DEFAULT_DOCUMENT_BRANDING.ru,
    ...(state.branding || {}),
  };

  // Strictly enforce Russian document language and private non-indexed metadata (never expose PII)
  useDocumentMeta({
    lang: 'ru',
    title: ruText.pageTitle,
    robots: 'noindex, nofollow, noarchive, nosnippet',
  });

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setState({
        loading: true,
        errorType: null,
        requiresPin: false,
        record: null,
        branding: null,
      });

      try {
        const res = await fetchPublicRecord(uniqueId);
        if (cancelled) return;

        if (res.requiresPin) {
          setState({
            loading: false,
            errorType: null,
            requiresPin: true,
            record: null,
            branding: res.branding || null,
          });
          return;
        }

        setState({
          loading: false,
          errorType: null,
          requiresPin: false,
          record: res.record,
          branding: res.branding || null,
        });
      } catch (err) {
        if (cancelled) return;
        const type =
          err.status === 404 || err.status === 400
            ? 'not_found'
            : err.status === 403
              ? 'unavailable'
              : 'error';
        setState({
          loading: false,
          errorType: type,
          requiresPin: false,
          record: null,
          branding: null,
        });
      }
    }

    if (uniqueId) {
      load();
    } else {
      setState({
        loading: false,
        errorType: 'not_found',
        requiresPin: false,
        record: null,
        branding: null,
      });
    }

    return () => {
      cancelled = true;
    };
  }, [uniqueId]);

  async function handlePinSubmit(e) {
    e.preventDefault();
    setPinError('');

    if (!pin.trim()) {
      setPinError(ruText.pinGate.errors.empty);
      return;
    }

    setSubmittingPin(true);
    try {
      const res = await unlockPublicRecord(uniqueId, pin.trim());
      setState({
        loading: false,
        errorType: null,
        requiresPin: false,
        record: res.record,
        branding: res.branding || state.branding,
      });
    } catch (err) {
      if (err.status === 429) {
        setPinError(ruText.pinGate.errors.rateLimited);
      } else if (err.status === 401 || err.status === 403) {
        setPinError(ruText.pinGate.errors.invalid);
      } else {
        setPinError(ruText.pinGate.errors.generic);
      }
    } finally {
      setSubmittingPin(false);
    }
  }

  if (state.loading) {
    return (
      <div className="doc-page-wrapper" lang="ru">
        <div className="doc-sheet px-6 py-16 text-center">
          <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-maroon-700 border-t-transparent" />
          <p className="mt-4 text-sm text-stone-600">{ruText.loading}</p>
        </div>
      </div>
    );
  }

  if (state.errorType) {
    return <PublicErrorPage type={state.errorType} />;
  }

  if (state.requiresPin) {
    return (
      <div className="doc-page-wrapper" lang="ru">
        <div className="doc-sheet">
          <header className="doc-header border-b border-stone-200">
            <div className="doc-brand">
              <div className="doc-brand-mark" aria-hidden="true">
                <svg viewBox="0 0 32 32" width="28" height="28">
                  <rect x="2" y="2" width="18" height="18" rx="3" fill="#762415" />
                  <path
                    d="M12 14v12h14"
                    fill="none"
                    stroke="#c76931"
                    strokeWidth="2.6"
                    strokeLinecap="square"
                  />
                </svg>
              </div>
              <div>
                <div className="doc-brand-title">{brand.brandTitle}</div>
                <div className="doc-brand-sub">{brand.brandSubtitle}</div>
              </div>
            </div>
            <div className="doc-portal-title">{brand.headerPortalName}</div>
          </header>

          <main className="px-5 py-10">
            <div className="mx-auto max-w-sm border border-stone-300 bg-white">
              <div className="bg-maroon-700 px-4 py-2.5 text-center text-sm font-bold text-white">
                {ruText.pinGate.banner}
              </div>
              <form onSubmit={handlePinSubmit} className="space-y-4 p-5">
                <p className="text-xs leading-relaxed text-stone-600">
                  {ruText.pinGate.description}
                </p>

                <div>
                  <label
                    htmlFor="pin-input"
                    className="mb-1 block text-xs font-semibold text-stone-700"
                  >
                    {ruText.pinGate.inputLabel}
                  </label>
                  <input
                    id="pin-input"
                    type="password"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    placeholder={ruText.pinGate.inputPlaceholder}
                    className="w-full border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-maroon-700 focus:outline-none"
                  />
                </div>

                {pinError && (
                  <div className="border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                    {pinError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submittingPin}
                  className="w-full bg-maroon-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-maroon-800 disabled:opacity-50"
                >
                  {submittingPin
                    ? ruText.pinGate.submittingLabel
                    : ruText.pinGate.submitLabel}
                </button>
              </form>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <DocumentView
      record={state.record}
      language="ru"
      branding={state.branding}
    />
  );
}
