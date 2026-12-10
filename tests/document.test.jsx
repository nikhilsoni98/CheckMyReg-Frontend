import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import DocumentView from '../src/components/document/DocumentView';
import PublicRecordPage from '../src/pages/public/PublicRecordPage';
import * as recordsService from '../src/services/recordsService';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const SAMPLE_RECORD = {
  personalDetails: {
    fullName: 'JAGDISH KUMAR',
    dateOfBirth: '2006-11-03T00:00:00.000Z',
    placeOfBirth: 'INDIA',
    gender: 'Male',
    citizenship: 'INDIA',
    foreignPassportNumber: 'AW496717',
    residenceAddress: 'MOSCOW, GAGARINA STREET, HOUSE 27, Apt. ROOM 302',
    registrationPeriodFrom: '2026-10-14T00:00:00.000Z',
    registrationDeadline: '2027-01-11T00:00:00.000Z',
    notificationNumber: '01/700-075/25/609633',
  },
  translations: {
    ru: {
      fullName: 'JAGDISH KUMAR',
      placeOfBirth: 'ИНДИЯ',
      gender: 'Мужской',
      citizenship: 'ИНДИЯ',
      residenceAddress: 'МОСКВА, УЛ. ГАГАРИНА, Д. 27, КВ. КОМН. 302',
    },
  },
};

describe('DocumentView rendering (RU & EN previews)', () => {
  it('renders exact 10 fields in Russian with preserved personal name, ru-RU dates, and zero government claims', () => {
    const { container } = render(
      <DocumentView record={SAMPLE_RECORD} language="ru" />
    );

    const text = container.textContent;
    expect(text).toContain('Сведения о физическом лице:');
    expect(text).toContain('Фамилия, имя, отчество:');
    expect(text).toContain('JAGDISH KUMAR');
    expect(text).toContain('3 ноября 2006 г.');
    expect(text).toContain('ИНДИЯ');
    expect(text).toContain('Мужской');
    expect(text).toContain('AW496717');
    expect(text).toContain('МОСКВА, УЛ. ГАГАРИНА, Д. 27, КВ. КОМН. 302');
    expect(text).toContain('14 октября 2026 г.');
    expect(text).toContain('11 января 2027 г.');
    expect(text).toContain('Уведомление зарегистрировано за № 01/700-075/25/609633');

    // Ensure no language switcher or prohibited government domain/law claims exist
    expect(container.querySelector('select')).toBeNull();
    expect(text).not.toContain('gosuslugi.ru');
    expect(text).not.toContain('economy.gov.ru');
    expect(text).not.toContain('63-ФЗ');
    expect(text).not.toContain('18.8');
  });

  it('renders English admin preview using the exact same document structure', () => {
    const { container } = render(
      <DocumentView record={SAMPLE_RECORD} language="en" />
    );

    const text = container.textContent;
    expect(text).toContain('Individual details:');
    expect(text).toContain('JAGDISH KUMAR');
    expect(text).toContain('November 3, 2006');
    expect(text).toContain('Male');
    expect(text).toContain('AW496717');
    expect(text).toContain('October 14, 2026');
    expect(text).toContain('January 11, 2027');
    expect(text).toContain('Notification registered under No. 01/700-075/25/609633');
  });
});

describe('PublicRecordPage Russian-only experience', () => {
  it('sets html lang="ru", noindex meta, and renders saved Russian record without PII in title', async () => {
    vi.spyOn(recordsService, 'fetchPublicRecord').mockResolvedValue({
      requiresPin: false,
      record: {
        personalDetails: {
          dateOfBirth: '2006-11-03T00:00:00.000Z',
          foreignPassportNumber: 'AW496717',
          registrationPeriodFrom: '2026-10-14T00:00:00.000Z',
          registrationDeadline: '2027-01-11T00:00:00.000Z',
          notificationNumber: '01/700-075/25/609633',
        },
        translations: SAMPLE_RECORD.translations,
      },
    });

    render(
      <MemoryRouter initialEntries={['/ru/testUniquePublicId123']}>
        <Routes>
          <Route path="/ru/:uniqueId" element={<PublicRecordPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(await screen.findByText('JAGDISH KUMAR')).toBeTruthy();
    expect(document.documentElement.lang).toBe('ru');
    expect(document.title).toBe('CheckMyReg — Частная информационная запись');
    expect(document.title).not.toContain('JAGDISH');
    const robots = document.querySelector('meta[name="robots"]');
    expect(robots?.getAttribute('content')).toContain('noindex');
  });

  it('renders Russian PIN prompt when record is PIN-protected', async () => {
    vi.spyOn(recordsService, 'fetchPublicRecord').mockResolvedValue({
      requiresPin: true,
    });

    render(
      <MemoryRouter initialEntries={['/ru/testPinProtected123']}>
        <Routes>
          <Route path="/ru/:uniqueId" element={<PublicRecordPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(await screen.findByText('Доступ к записи ограничен')).toBeTruthy();
  });
});
