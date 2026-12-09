import React from 'react';
import {
  DEFAULT_DOCUMENT_BRANDING,
  PUBLIC_STATIC_TEXT_RU,
} from '../../i18n/translationDictionary';
import '../../styles/document.css';

export default function PublicErrorPage({ type = 'not_found' }) {
  const brand = DEFAULT_DOCUMENT_BRANDING.ru;
  const errText = PUBLIC_STATIC_TEXT_RU.errors;
  const msg = errText[type] || errText.not_found;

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

        <main className="px-6 py-12 text-center">
          <div className="mx-auto max-w-md border border-stone-200 bg-stone-50 px-6 py-8">
            <div className="mx-auto mb-4 h-1.5 w-16 bg-maroon-700" />
            <h1 className="text-lg font-bold text-stone-900">{msg.title}</h1>
            <p className="mt-3 text-sm leading-relaxed text-stone-600">
              {msg.description}
            </p>
            <p className="mt-5 text-xs text-stone-500">{errText.hint}</p>
          </div>
        </main>

        <footer className="doc-footer-bar">
          {errText.footerColumns.map((col, idx) => (
            <div key={idx}>
              <div className="doc-footer-col-title">{col.title}</div>
              <div className="doc-footer-col-desc">{col.description}</div>
            </div>
          ))}
        </footer>
      </div>
    </div>
  );
}
