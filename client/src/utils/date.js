const zone = 'Asia/Kolkata';

const dayKey = new Intl.DateTimeFormat('en-CA', { timeZone: zone }); // YYYY-MM-DD
const dateText = new Intl.DateTimeFormat('en-IN', {
  timeZone: zone, day: '2-digit', month: 'short', year: 'numeric',
});
const dateTimeText = new Intl.DateTimeFormat('en-IN', {
  timeZone: zone, day: '2-digit', month: 'short', year: 'numeric',
  hour: 'numeric', minute: '2-digit',
});

export const todayIST = () => dayKey.format(new Date());

export const formatDate = (value) => (value ? dateText.format(new Date(value)) : '—');

export const formatDateTime = (value) => (value ? dateTimeText.format(new Date(value)) : '—');
