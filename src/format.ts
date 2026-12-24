const MONTHS_NOM = [
  'январь',
  'февраль',
  'март',
  'апрель',
  'май',
  'июнь',
  'июль',
  'август',
  'сентябрь',
  'октябрь',
  'ноябрь',
  'декабрь',
];

const MONTHS = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
];

const WEEKDAYS = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];
const WEEKDAYS_SHORT = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];

export const plural = (value: number, forms: [string, string, string]) => {
  const tens = Math.abs(value) % 100;
  const ones = tens % 10;
  const form =
    tens > 10 && tens < 20 ? forms[2] : ones === 1 ? forms[0] : ones > 1 && ones < 5 ? forms[1] : forms[2];
  return `${value.toLocaleString('ru-RU')} ${form}`;
};

export const pointsText = (value: number) => plural(value, ['балл', 'балла', 'баллов']);

const pad = (value: number) => String(value).padStart(2, '0');

export const formatTime = (iso: string) => {
  const date = new Date(iso);
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

export const formatDay = (iso: string) => {
  const date = new Date(iso);
  return `${date.getDate()} ${MONTHS[date.getMonth()]}`;
};

export const formatFull = (iso: string) => {
  const date = new Date(iso);
  return `${WEEKDAYS[date.getDay()]}, ${date.getDate()} ${MONTHS[date.getMonth()]}, ${formatTime(iso)}`;
};

export const formatDayTime = (iso: string) => {
  const date = new Date(iso);
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const target = new Date(date);
  target.setHours(0, 0, 0, 0);
  const days = Math.round((target.getTime() - start.getTime()) / 86400000);
  const time = formatTime(iso);
  if (days === 0) return `Сегодня, ${time}`;
  if (days === 1) return `Завтра, ${time}`;
  if (days === -1) return `Вчера, ${time}`;
  return `${WEEKDAYS_SHORT[date.getDay()]}, ${date.getDate()} ${MONTHS[date.getMonth()]}, ${time}`;
};

export const daysUntil = (iso: string) => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const target = new Date(iso);
  target.setHours(0, 0, 0, 0);
  const days = Math.round((target.getTime() - start.getTime()) / 86400000);
  if (days <= 0) return 'сегодня';
  if (days === 1) return 'завтра';
  return `через ${plural(days, ['день', 'дня', 'дней'])}`;
};

export const fromNow = (iso: string) => {
  const diff = Date.now() - new Date(iso).getTime();
  const minutes = Math.round(diff / 60000);
  if (minutes < 1) return 'только что';
  if (minutes < 60) return `${plural(minutes, ['минуту', 'минуты', 'минут'])} назад`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${plural(hours, ['час', 'часа', 'часов'])} назад`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${plural(days, ['день', 'дня', 'дней'])} назад`;
  return formatDay(iso);
};

export const toDateInput = (iso?: string) => {
  const date = iso ? new Date(iso) : new Date(Date.now() + 7 * 86400000);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

export const toTimeInput = (iso?: string, fallback = '18:00') => {
  if (!iso) return fallback;
  return formatTime(iso);
};

export const combineLocal = (date: string, time: string) => {
  const [year, month, day] = date.split('-').map(Number);
  const [hours, minutes] = time.split(':').map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1, hours ?? 0, minutes ?? 0, 0).toISOString();
};

export const monthTitle = (year: number, month: number) => {
  const name = MONTHS_NOM[month];
  return `${name[0].toUpperCase()}${name.slice(1)} ${year}`;
};
