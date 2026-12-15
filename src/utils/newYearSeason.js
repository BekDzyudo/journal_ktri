// Yangi yil bezagi 10-dekabrdan 14-yanvargacha (shu kun ham kiradi) ko'rinadi.
const START_DAY_DECEMBER = 10;
const END_DAY_JANUARY = 14;

export function isNewYearSeason(now = new Date()) {
  const month = now.getMonth();
  const day = now.getDate();
  return (month === 11 && day >= START_DAY_DECEMBER) || (month === 0 && day <= END_DAY_JANUARY);
}
