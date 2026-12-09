/**
 * Centralized English-to-Russian translation dictionary for all fixed public-page labels,
 * static Russian portal interface strings, gender values, and common citizenship mappings.
 */

export const DOCUMENT_LABELS = {
  ru: {
    banner: 'Сведения о физическом лице:',
    fullName: 'Фамилия, имя, отчество:',
    dateOfBirth: 'Дата рождения:',
    placeOfBirth: 'Место рождения:',
    gender: 'Пол:',
    citizenship: 'Гражданство:',
    foreignPassportNumber: 'Заграничный паспорт:',
    residenceAddress: 'Адрес проживания:',
    registrationPeriodFrom: 'Срок постановки на учёт с:',
    registrationDeadline: 'Срок регистрации до:',
    notificationPrefix: 'Уведомление зарегистрировано за №',
  },
  en: {
    banner: 'Individual details:',
    fullName: 'Last name, first name, patronymic:',
    dateOfBirth: 'Date of birth:',
    placeOfBirth: 'Place of birth:',
    gender: 'Gender:',
    citizenship: 'Citizenship:',
    foreignPassportNumber: 'Foreign passport:',
    residenceAddress: 'Residence address:',
    registrationPeriodFrom: 'Registration period from:',
    registrationDeadline: 'Registration deadline:',
    notificationPrefix: 'Notification registered under No.',
  },
};

export const GENDER_RU_DICTIONARY = {
  male: 'Мужской',
  female: 'Женский',
  m: 'Мужской',
  f: 'Женский',
  мужской: 'Мужской',
  женский: 'Женский',
};

export const CITIZENSHIP_RU_DICTIONARY = {
  india: 'Индия',
  indian: 'Индия',
  'republic of india': 'Республика Индия',
  russia: 'Россия',
  russian: 'Россия',
  'russian federation': 'Российская Федерация',
  uzbekistan: 'Узбекистан',
  uzbek: 'Узбекистан',
  tajikistan: 'Таджикистан',
  tajik: 'Таджикистан',
  kyrgyzstan: 'Киргизия',
  kyrgyz: 'Киргизия',
  'kyrgyz republic': 'Киргизская Республика',
  kazakhstan: 'Казахстан',
  kazakh: 'Казахстан',
  belarus: 'Беларусь',
  belarusian: 'Беларусь',
  armenia: 'Армения',
  armenian: 'Армения',
  azerbaijan: 'Азербайджан',
  azerbaijani: 'Азербайджан',
  georgia: 'Грузия',
  georgian: 'Грузия',
  moldova: 'Молдова',
  turkmenistan: 'Туркменистан',
  ukraine: 'Украина',
  china: 'Китай',
  chinese: 'Китай',
  "people's republic of china": 'Китайская Народная Республика',
  prc: 'КНР',
  vietnam: 'Вьетнам',
  vietnamese: 'Вьетнам',
  turkey: 'Турция',
  turkish: 'Турция',
  turkiye: 'Турция',
  egypt: 'Египет',
  egyptian: 'Египет',
  bangladesh: 'Бангладеш',
  bangladeshi: 'Бангладеш',
  pakistan: 'Пакистан',
  pakistani: 'Пакистан',
  nepal: 'Непал',
  nepalese: 'Непал',
  'sri lanka': 'Шри-Ланка',
  indonesia: 'Индонезия',
  indonesian: 'Индонезия',
  thailand: 'Таиланд',
  philippines: 'Филиппины',
  malaysia: 'Малайзия',
  'south korea': 'Южная Корея',
  'republic of korea': 'Республика Корея',
  japan: 'Япония',
  nigeria: 'Нигерия',
  nigerian: 'Нигерия',
  ghana: 'Гана',
  kenya: 'Кения',
  ethiopia: 'Эфиопия',
  cameroon: 'Камерун',
  morocco: 'Марокко',
  algeria: 'Алжир',
  tunisia: 'Тунис',
  iran: 'Иран',
  iraq: 'Ирак',
  syria: 'Сирия',
  jordan: 'Иордания',
  lebanon: 'Ливан',
  yemen: 'Йемен',
  afghanistan: 'Афганистан',
  serbia: 'Сербия',
  germany: 'Германия',
  german: 'Германия',
  france: 'Франция',
  french: 'Франция',
  italy: 'Италия',
  italian: 'Италия',
  spain: 'Испания',
  spanish: 'Испания',
  poland: 'Польша',
  romania: 'Румыния',
  bulgaria: 'Болгария',
  greece: 'Греция',
  'united kingdom': 'Великобритания',
  uk: 'Великобритания',
  britain: 'Великобритания',
  'great britain': 'Великобритания',
  'united states': 'США',
  'united states of america': 'США',
  usa: 'США',
  us: 'США',
  canada: 'Канада',
  canadian: 'Канада',
  mexico: 'Мексика',
  brazil: 'Бразилия',
  argentina: 'Аргентина',
  colombia: 'Колумбия',
  australia: 'Австралия',
  'new zealand': 'Новая Зеландия',
  'united arab emirates': 'ОАЭ',
  uae: 'ОАЭ',
  'saudi arabia': 'Саудовская Аравия',
  israel: 'Израиль',
};

export function translateGenderToRu(value) {
  if (!value) return '';
  const key = String(value).trim().toLowerCase();
  return GENDER_RU_DICTIONARY[key] || String(value).trim();
}

export function translateCitizenshipToRu(value) {
  if (!value) return '';
  const trimmed = String(value).trim();
  const hit = CITIZENSHIP_RU_DICTIONARY[trimmed.toLowerCase()];
  if (!hit) return trimmed;
  const letters = trimmed.replace(/[^a-zA-Zа-яА-ЯёЁ]/g, '');
  if (letters && letters === letters.toUpperCase()) {
    return hit.toUpperCase();
  }
  return hit;
}

export const DEFAULT_DOCUMENT_BRANDING = {
  ru: {
    brandTitle: 'ЧАСТНЫЙ ПОРТАЛ',
    brandSubtitle: 'частная информационная запись',
    headerPortalName:
      'ЧАСТНАЯ СПРАВОЧНАЯ СИСТЕМА УЧЁТА ИНДИВИДУАЛЬНЫХ СВЕДЕНИЙ',
    legalNoticeBanner:
      'Настоящая страница является частной информационной записью, сформированной оператором портала исключительно в справочных целях. Данная электронная карточка не является официальным государственным документом, юридическим удостоверением или заменой оригиналов документов.',
    infoLeftTitle: 'ЧАСТНЫЙ ИНФОРМАЦИОННЫЙ ПОРТАЛ — СПРАВОЧНАЯ КАРТОЧКА',
    infoLeftText:
      'Просмотр частных регистрационных сведений по персональному QR-коду.',
    infoRightText:
      'Оператор сведений:\nЧастный информационный сервис\nЭлектронная справочная запись',
    attentionTitle: 'ВНИМАНИЕ!',
    attentionBody:
      'Информация, представленная на данной странице, предназначена исключительно для частного справочного использования и размещена уполномоченным администратором портала с согласия владельца сведений. Настоящий ресурс не является государственным органом и не подтверждает официальный миграционный или правовой статус.',
    footerColumns: [
      {
        title: 'Частный портал',
        description: 'Информационная карточка',
      },
      {
        title: 'Статус записи',
        description: 'Частные справочные данные',
      },
      {
        title: 'QR-доступ',
        description: 'Уникальный идентификатор',
      },
      {
        title: 'Конфиденциальность',
        description: 'Закрытая от индексации страница',
      },
    ],
  },
  en: {
    brandTitle: 'PRIVATE PORTAL',
    brandSubtitle: 'private information record',
    headerPortalName:
      'PRIVATE REFERENCE SYSTEM FOR INDIVIDUAL INFORMATION RECORDS',
    legalNoticeBanner:
      'This page is a private informational record generated by the portal operator strictly for reference purposes. This electronic card is not an official government document, legal certification, or replacement for original documents.',
    infoLeftTitle: 'PRIVATE INFORMATION PORTAL — REFERENCE RECORD',
    infoLeftText:
      'Viewing private registration reference details via a unique QR code.',
    infoRightText:
      'Record Controller:\nPrivate Information Service\nElectronic Reference Card',
    attentionTitle: 'ATTENTION!',
    attentionBody:
      'The information displayed on this page is strictly for private reference purposes and is published by the authorized portal administrator with the data subject’s consent. This resource is not a government authority and does not certify official immigration or legal status.',
    footerColumns: [
      {
        title: 'Private Portal',
        description: 'Electronic information card',
      },
      {
        title: 'Record Status',
        description: 'Private reference data',
      },
      {
        title: 'QR Access',
        description: 'Unique non-guessable ID',
      },
      {
        title: 'Confidentiality',
        description: 'Non-indexed private page',
      },
    ],
  },
};

export const PUBLIC_STATIC_TEXT_RU = {
  pageTitle: 'Частная информационная запись',
  portalLandingTitle: 'Частный информационный портал',
  loading: 'Загрузка информационной записи…',
  landing: {
    heading: 'Доступ осуществляется только по QR-коду',
    description:
      'Для просмотра индивидуальной информационной карточки используйте уникальный QR-код или прямую персональную ссылку.',
  },
  pinGate: {
    banner: 'Доступ к записи ограничен',
    description:
      'Для просмотра данной частной информационной карточки введите установленный ПИН-код доступа.',
    inputLabel: 'ПИН-код доступа',
    inputPlaceholder: 'Введите ПИН-код',
    submitLabel: 'Открыть запись',
    submittingLabel: 'Проверка…',
    errors: {
      empty: 'Введите ПИН-код.',
      rateLimited: 'Превышено число попыток. Повторите попытку позже.',
      invalid: 'Неверный ПИН-код. Проверьте данные и повторите попытку.',
      generic: 'Ошибка проверки ПИН-кода. Попробуйте позже.',
    },
  },
  errors: {
    not_found: {
      title: 'Запись не найдена',
      description:
        'Запрошенная информационная карточка не найдена, была удалена или QR-ссылка содержит ошибку.',
    },
    unavailable: {
      title: 'Запись временно недоступна',
      description:
        'Публикация данной информационной записи приостановлена или ещё не активирована владельцем портала.',
    },
    error: {
      title: 'Сервис временно недоступен',
      description:
        'Не удалось загрузить информационную запись. Пожалуйста, повторите попытку позже.',
    },
    hint: 'Проверьте корректность QR-кода или обратитесь к администратору, предоставившему ссылку.',
    footerColumns: [
      { title: 'Частный портал', description: 'Информационная карточка' },
      { title: 'Доступ по QR', description: 'Защищённый просмотр' },
      { title: 'Статус', description: 'Сведения недоступны' },
      { title: 'Конфиденциальность', description: 'Закрытая страница' },
    ],
  },
};
