import { DEFAULT_DOCUMENT_BRANDING } from '../i18n/translationDictionary';

export const DEFAULT_PORTAL_SETTINGS = {
  requiredFields: {
    fullName: true,
    dateOfBirth: true,
    placeOfBirth: true,
    gender: true,
    citizenship: true,
    foreignPassportNumber: true,
    residenceAddress: true,
    registrationPeriodFrom: true,
    registrationDeadline: true,
    notificationNumber: true,
  },
  branding: DEFAULT_DOCUMENT_BRANDING,
};

export const PERSONAL_FIELD_DEFINITIONS = [
  { key: 'fullName', label: 'Last name, first name, patronymic', type: 'text' },
  { key: 'dateOfBirth', label: 'Date of birth', type: 'date' },
  { key: 'placeOfBirth', label: 'Place of birth', type: 'text' },
  { key: 'gender', label: 'Gender', type: 'select' },
  { key: 'citizenship', label: 'Citizenship', type: 'text' },
  { key: 'foreignPassportNumber', label: 'Foreign passport number', type: 'text' },
  { key: 'residenceAddress', label: 'Residence address', type: 'textarea' },
  { key: 'registrationPeriodFrom', label: 'Registration period from', type: 'date' },
  { key: 'registrationDeadline', label: 'Registration deadline', type: 'date' },
  { key: 'notificationNumber', label: 'Notification registration number', type: 'text' },
];
