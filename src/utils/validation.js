import { PERSONAL_FIELD_DEFINITIONS } from './portalDefaults';

export function validateRecordForm(formValues, requiredFields = {}, { isDraft = false } = {}) {
  const errors = {};

  if (isDraft) {
    // Allow saving partial drafts, but require at least a name so records remain identifiable
    if (!formValues.fullName || !formValues.fullName.trim()) {
      errors.fullName = 'Full name is required even when saving a draft.';
    }
  } else {
    for (const field of PERSONAL_FIELD_DEFINITIONS) {
      if (requiredFields[field.key]) {
        const val = formValues[field.key];
        if (!val || !String(val).trim()) {
          errors[field.key] = `${field.label} is required.`;
        }
      }
    }
  }

  // Validate date ordering when both dates are supplied
  if (formValues.registrationPeriodFrom && formValues.registrationDeadline) {
    const start = new Date(formValues.registrationPeriodFrom);
    const end = new Date(formValues.registrationDeadline);
    if (!Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime()) && end < start) {
      errors.registrationDeadline = 'Registration deadline cannot be earlier than registration start date.';
    }
  }

  if (formValues.pinEnabled && formValues.pinCode) {
    if (!/^\d{4,8}$/.test(formValues.pinCode.trim())) {
      errors.pinCode = 'PIN must be 4 to 8 digits.';
    }
  }

  return errors;
}
