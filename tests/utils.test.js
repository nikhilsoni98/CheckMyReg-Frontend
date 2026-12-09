import { describe, it, expect } from 'vitest';
import { API_BASE, resolveApiBase } from '../src/services/api';
import { formatDocumentDate, toDateInputValue } from '../src/utils/formatters';
import { validateRecordForm } from '../src/utils/validation';
import {
  translateCitizenshipToRu,
  translateGenderToRu,
} from '../src/i18n/translationDictionary';

describe('Date formatters (ru-RU & en-US UTC-safe)', () => {
  it('formats dates cleanly in English and Russian locales without timezone drift', () => {
    expect(formatDocumentDate('2006-11-03T00:00:00.000Z', 'en')).toBe('November 3, 2006');
    expect(formatDocumentDate('2006-11-03T00:00:00.000Z', 'ru')).toBe('3 ноября 2006 г.');
    expect(formatDocumentDate('2026-10-14', 'en')).toBe('October 14, 2026');
    expect(formatDocumentDate('2027-01-11', 'ru')).toBe('11 января 2027 г.');
    expect(toDateInputValue('2006-11-03T00:00:00.000Z')).toBe('2006-11-03');
  });
});

describe('Centralized EN->RU dictionary', () => {
  it('maps gender and common citizenship values cleanly while preserving case and unknowns', () => {
    expect(translateGenderToRu('Male')).toBe('Мужской');
    expect(translateGenderToRu('Female')).toBe('Женский');
    expect(translateCitizenshipToRu('INDIA')).toBe('ИНДИЯ');
    expect(translateCitizenshipToRu('Uzbekistan')).toBe('Узбекистан');
    expect(translateCitizenshipToRu('USA')).toBe('США');
    expect(translateCitizenshipToRu('Custom Nation')).toBe('Custom Nation');
  });
});

describe('Record validation', () => {
  it('enforces configurable required fields for complete save while allowing partial drafts', () => {
    const required = {
      fullName: true,
      dateOfBirth: true,
      foreignPassportNumber: true,
    };

    const draftErrors = validateRecordForm({ fullName: 'JAGDISH KUMAR' }, required, {
      isDraft: true,
    });
    expect(Object.keys(draftErrors)).toHaveLength(0);

    const fullErrors = validateRecordForm({ fullName: 'JAGDISH KUMAR' }, required, {
      isDraft: false,
    });
    expect(fullErrors.dateOfBirth).toBeTruthy();
    expect(fullErrors.foreignPassportNumber).toBeTruthy();
  });

  it('rejects registration deadline earlier than start date', () => {
    const errors = validateRecordForm(
      {
        fullName: 'TEST USER',
        registrationPeriodFrom: '2026-10-14',
        registrationDeadline: '2026-10-01',
      },
      { fullName: true },
      { isDraft: true }
    );
    expect(errors.registrationDeadline).toBeTruthy();
  });

  it('normalizes VITE_API_URL with or without trailing slashes and /api suffix', () => {
    expect(API_BASE).toBeTruthy();
    expect(resolveApiBase('')).toBe('/api');
    expect(resolveApiBase('http://localhost:5000')).toBe('http://localhost:5000/api');
    expect(resolveApiBase('https://my-api.onrender.com/')).toBe('https://my-api.onrender.com/api');
    expect(resolveApiBase('https://my-api.onrender.com/api/')).toBe('https://my-api.onrender.com/api');
  });
});
