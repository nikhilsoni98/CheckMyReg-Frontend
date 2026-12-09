import React from 'react';
import { formatDocumentDate } from '../../utils/formatters';
import {
  DEFAULT_DOCUMENT_BRANDING,
  DOCUMENT_LABELS,
  translateCitizenshipToRu,
  translateGenderToRu,
} from '../../i18n/translationDictionary';
import '../../styles/document.css';

export default function DocumentView({
  record,
  language = 'ru',
  branding,
}) {
  const lang = language === 'en' ? 'en' : 'ru';
  const t = DOCUMENT_LABELS[lang];
  const defaultBrand = DEFAULT_DOCUMENT_BRANDING[lang];
  const activeBrand = {
    ...defaultBrand,
    ...(branding?.[lang] || branding || {}),
  };
  const footerColumns =
    Array.isArray(activeBrand.footerColumns) && activeBrand.footerColumns.length > 0
      ? activeBrand.footerColumns
      : defaultBrand.footerColumns;

  const pd = record?.personalDetails || {};
  const ruTr = record?.translations?.ru || {};

  // Personal names, passport numbers, notification numbers, and dates remain unaltered
  const displayFullName =
    lang === 'ru' ? ruTr.fullName || pd.fullName || '—' : pd.fullName || '—';
  const displayDob = formatDocumentDate(pd.dateOfBirth, lang);
  const displayPob =
    lang === 'ru' ? ruTr.placeOfBirth || pd.placeOfBirth || '—' : pd.placeOfBirth || '—';
  const displayGender =
    lang === 'ru'
      ? ruTr.gender || translateGenderToRu(pd.gender) || '—'
      : pd.gender || '—';
  const displayCitizenship =
    lang === 'ru'
      ? ruTr.citizenship || translateCitizenshipToRu(pd.citizenship) || '—'
      : pd.citizenship || '—';
  const displayPassport = pd.foreignPassportNumber || '—';
  const displayAddress =
    lang === 'ru'
      ? ruTr.residenceAddress || pd.residenceAddress || '—'
      : pd.residenceAddress || '—';
  const displayRegFrom = formatDocumentDate(pd.registrationPeriodFrom, lang);
  const displayRegDeadline = formatDocumentDate(pd.registrationDeadline, lang);
  const displayNotification = pd.notificationNumber || '—';

  const brandTitleLines = String(activeBrand.brandTitle || '').split('\n');
  const infoRightLines = String(activeBrand.infoRightText || '').split('\n');

  return (
    <div className="doc-page-wrapper" lang={lang}>
      <article className="doc-sheet" aria-label={t.banner}>
        {/* Top private portal header matching reference proportion */}
        <header className="doc-header">
          <div className="doc-brand">
            <div className="doc-brand-mark" aria-hidden="true">
              <svg viewBox="0 0 32 32" width="28" height="28">
                <defs>
                  <linearGradient id="portalMarkGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#d77838" />
                    <stop offset="100%" stopColor="#762415" />
                  </linearGradient>
                </defs>
                <rect x="2" y="2" width="18" height="18" rx="3" fill="url(#portalMarkGrad)" />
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
              <div className="doc-brand-title">
                {brandTitleLines.map((line, i) => (
                  <React.Fragment key={i}>
                    {line}
                    {i < brandTitleLines.length - 1 && <br />}
                  </React.Fragment>
                ))}
              </div>
              {activeBrand.brandSubtitle && (
                <div className="doc-brand-sub">{activeBrand.brandSubtitle}</div>
              )}
            </div>
          </div>

          <div className="doc-portal-title">{activeBrand.headerPortalName}</div>
        </header>

        {/* Exact 10-field Document Table */}
        <section className="doc-table-container">
          <div className="doc-table-banner">{t.banner}</div>
          <table className="doc-table">
            <tbody>
              {/* 1. Last name, first name, patronymic */}
              <tr className="doc-row-white">
                <th scope="row" className="doc-cell-label text-left">
                  {t.fullName}
                </th>
                <td className="doc-cell-value uppercase">{displayFullName}</td>
              </tr>

              {/* 2. Date of birth */}
              <tr className="doc-row-maroon">
                <th scope="row" className="doc-cell-label text-left">
                  {t.dateOfBirth}
                </th>
                <td className="doc-cell-value">{displayDob}</td>
              </tr>

              {/* 3. Place of birth */}
              <tr className="doc-row-white">
                <th scope="row" className="doc-cell-label text-left">
                  {t.placeOfBirth}
                </th>
                <td className="doc-cell-value uppercase">{displayPob}</td>
              </tr>

              {/* 4. Gender */}
              <tr className="doc-row-maroon">
                <th scope="row" className="doc-cell-label text-left">
                  {t.gender}
                </th>
                <td className="doc-cell-value">{displayGender}</td>
              </tr>

              {/* 5. Citizenship */}
              <tr className="doc-row-white">
                <th scope="row" className="doc-cell-label text-left">
                  {t.citizenship}
                </th>
                <td className="doc-cell-value uppercase">{displayCitizenship}</td>
              </tr>

              {/* 6. Foreign passport number */}
              <tr className="doc-row-maroon-paired-top">
                <th scope="row" className="doc-cell-label text-left">
                  {t.foreignPassportNumber}
                </th>
                <td className="doc-cell-value uppercase">{displayPassport}</td>
              </tr>

              {/* 7. Residence address */}
              <tr className="doc-row-maroon">
                <th scope="row" className="doc-cell-label text-left">
                  {t.residenceAddress}
                </th>
                <td className="doc-cell-value uppercase whitespace-pre-line">
                  {displayAddress}
                </td>
              </tr>

              {/* 8. Registration period from */}
              <tr className="doc-row-white">
                <th scope="row" className="doc-cell-label text-left">
                  {t.registrationPeriodFrom}
                </th>
                <td className="doc-cell-value">{displayRegFrom}</td>
              </tr>

              {/* 9. Registration deadline */}
              <tr className="doc-row-maroon">
                <th scope="row" className="doc-cell-label text-left">
                  {t.registrationDeadline}
                </th>
                <td className="doc-cell-value">{displayRegDeadline}</td>
              </tr>
            </tbody>
          </table>

          {/* 10. Notification registration number */}
          <div className="doc-notification-strip">
            {t.notificationPrefix} {displayNotification}
          </div>
        </section>

        {/* Client-approved informational notice bar */}
        <section className="doc-notice-bar">{activeBrand.legalNoticeBanner}</section>

        {/* Two-column client branding & source block */}
        <section className="doc-info-split">
          <div>
            <div className="doc-info-heading">{activeBrand.infoLeftTitle}</div>
            <p className="doc-info-subtext">{activeBrand.infoLeftText}</p>
          </div>
          <div className="doc-info-right">
            {infoRightLines.map((line, idx) => (
              <div key={idx} className={idx === 0 ? 'font-medium text-stone-700' : ''}>
                {line}
              </div>
            ))}
          </div>
        </section>

        {/* Centered Attention / Reference Note */}
        <section className="doc-attention-section">
          <h2 className="doc-attention-title">{activeBrand.attentionTitle}</h2>
          <p className="doc-attention-body">{activeBrand.attentionBody}</p>
        </section>

        {/* Bottom Maroon Footer */}
        <footer className="doc-footer-bar">
          {footerColumns.map((col, idx) => (
            <div key={idx}>
              <div className="doc-footer-col-title">{col.title}</div>
              <div className="doc-footer-col-desc">{col.description}</div>
            </div>
          ))}
        </footer>
      </article>
    </div>
  );
}
