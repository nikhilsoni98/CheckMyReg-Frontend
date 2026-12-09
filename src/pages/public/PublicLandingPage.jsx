import React from 'react';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import {
  DEFAULT_DOCUMENT_BRANDING,
  PUBLIC_STATIC_TEXT_RU,
} from '../../i18n/translationDictionary';
import '../../styles/document.css';

export default function PublicLandingPage() {
  const brand = DEFAULT_DOCUMENT_BRANDING.ru;

  useDocumentMeta({
    lang: 'ru',
    title: PUBLIC_STATIC_TEXT_RU.portalLandingTitle,
    robots: 'noindex, nofollow, noarchive, nosnippet',
  });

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
            <h1 className="text-lg font-bold text-stone-900">
              {PUBLIC_STATIC_TEXT_RU.landing.heading}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-stone-600">
              {PUBLIC_STATIC_TEXT_RU.landing.description}
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
