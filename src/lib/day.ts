export const todayStr = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: process.env.APP_TZ || 'Asia/Kolkata' }).format(new Date());
