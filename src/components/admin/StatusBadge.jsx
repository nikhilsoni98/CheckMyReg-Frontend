import React from 'react';

const STATUS_STYLES = {
  published: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  draft: 'bg-amber-50 text-amber-800 border-amber-200',
  unpublished: 'bg-stone-100 text-stone-700 border-stone-300',
  qr_ready: 'bg-sky-50 text-sky-800 border-sky-200',
  qr_pending: 'bg-stone-100 text-stone-600 border-stone-200',
  reviewed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  needs_review: 'bg-amber-50 text-amber-700 border-amber-200',
};

const LABELS = {
  published: 'Published',
  draft: 'Draft',
  unpublished: 'Unpublished',
  qr_ready: 'Generated',
  qr_pending: 'Not Generated',
  reviewed: 'Reviewed',
  needs_review: 'Needs Review',
};

export default function StatusBadge({ status, label }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.draft;
  const text = label || LABELS[status] || status;
  return (
    <span
      className={`inline-flex items-center rounded border px-2 py-0.5 text-xs font-medium ${style}`}
    >
      {text}
    </span>
  );
}
