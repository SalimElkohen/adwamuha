// Goals offered at first launch. Users pick any of these and can add their own.
// freq: 'daily' or 'weekly' (perWeek times a week). target/unit: optional count or amount.

export const CATALOG = [
  { id: 'mosque', pack: 'muslim', freq: 'daily', en: 'At least one prayer in the mosque', ar: 'صلاة واحدة على الأقل في المسجد', enShort: 'Prayer in the mosque', arShort: 'صلاة في المسجد' },
  { id: 'fajr_on_time', pack: 'muslim', freq: 'daily', en: 'Fajr on time', ar: 'صلاة الفجر في وقتها' },
  // the amount is part of the name ({n} = the goal's amount, ¼ by default)
  { id: 'quran', pack: 'muslim', freq: 'daily', target: '¼', unitEn: 'hizb of Quran', unitAr: 'حزب من القرآن', amountInName: true,
    en: 'Read {n} hizb of Quran', ar: 'قراءة {h} من القرآن', enShort: 'Read {n} hizb', arShort: 'قراءة {h}' },
  { id: 'adhkar_morning', pack: 'muslim', freq: 'daily', en: 'Morning adhkar', ar: 'أذكار الصباح' },
  { id: 'adhkar_evening', pack: 'muslim', freq: 'daily', en: 'Evening adhkar', ar: 'أذكار المساء' },
  // Muslim 597: subḥānAllāh 33, al-ḥamdu lillāh 33, Allāhu akbar 33, and lā ilāha illā-llāh… to complete the hundred
  { id: 'adhkar_salah', pack: 'muslim', freq: 'daily', target: '33 · 33 · 33 + 1', en: 'Dhikr after each prayer', ar: 'الأذكار بعد كل صلاة', enShort: 'After-prayer dhikr' },
  { id: 'istighfar', pack: 'muslim', freq: 'daily', target: '100', unitEn: 'times', unitAr: 'مرة', en: 'Istighfar', ar: 'الاستغفار' },
  { id: 'salawat', pack: 'muslim', freq: 'daily', target: '100', unitEn: 'times', unitAr: 'مرة', en: 'Salawat on the Prophet ﷺ', ar: 'الصلاة على النبي ﷺ', enShort: 'Salawat on the Prophet', arShort: 'الصلاة على النبي' },
  { id: 'tahlil', pack: 'muslim', freq: 'daily', target: '100', unitEn: 'times', unitAr: 'مرة', en: 'Lā ilāha illā-llāh waḥdahu lā sharīka lah…', ar: 'لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير', enShort: 'Tahlīl', arShort: 'التهليل' },
  { id: 'tasbih_azim', pack: 'muslim', freq: 'daily', target: '100', unitEn: 'times', unitAr: 'مرة', en: 'SubḥānAllāh wa biḥamdih, SubḥānAllāh al-ʿAẓīm', ar: 'سبحان الله وبحمده، سبحان الله العظيم', enShort: 'SubḥānAllāh wa biḥamdih', arShort: 'سبحان الله وبحمده' },
  { id: 'duha', pack: 'muslim', freq: 'daily', en: 'Duha prayer', ar: 'صلاة الضحى' },
  { id: 'shafa_witr', pack: 'muslim', freq: 'daily', en: 'Shafʿ & Witr', ar: 'الشفع والوتر' },
  { id: 'sadaqa', pack: 'muslim', freq: 'weekly', perWeek: 1, en: 'Sadaqa', ar: 'الصدقة' },
  // days: weekdays it can be done on (0 = Sunday … 6 = Saturday); once done in a week, the rest of that week shows it as done
  { id: 'fast_mon_thu', pack: 'muslim', freq: 'weekly', perWeek: 1, days: [0, 1, 2, 3, 4, 5, 6], en: 'Fast at least one day a week', ar: 'صيام يوم واحد على الأقل في الأسبوع', enShort: 'Fast one day a week', arShort: 'صيام يوم في الأسبوع' },
  { id: 'sport', pack: 'life', freq: 'weekly', perWeek: 3, en: 'Sport', ar: 'الرياضة' },
  // weekInUnit: the unit already says "a week", so the "1× a week" line is not shown
  { id: 'read_pages', pack: 'life', freq: 'weekly', perWeek: 1, weekInUnit: true, target: '10', unitEn: 'pages a week', unitAr: 'صفحات في الأسبوع', en: 'Read a book', ar: 'قراءة كتاب' },
  { id: 'sleep_early', pack: 'life', freq: 'daily', en: 'Sleep early', ar: 'النوم مبكرًا' },
  { id: 'early_start', pack: 'life', freq: 'daily', en: 'Start the day early', ar: 'البكور' },
  { id: 'eat_healthy', pack: 'life', freq: 'daily', en: 'Eat healthy', ar: 'الأكل الصحي' },
  // retired suggestions: no longer offered, kept so goals people already track still show their names
  { id: 'five_on_time', pack: 'muslim', hidden: true, freq: 'daily', en: '5 prayers on time', ar: 'الصلوات الخمس في وقتها' },
  { id: 'no_sugar', pack: 'life', hidden: true, freq: 'daily', en: 'No sugar', ar: 'بدون سكر' },
  { id: 'witr', pack: 'muslim', hidden: true, freq: 'daily', en: 'Witr', ar: 'صلاة الوتر' },
];

// Arabic says the Quran amount in words: ربع حزب، نصف حزب، حزب واحد، حزبين، 3 أحزاب…
export function hizbAr(n) {
  const v = String(n || '¼').trim();
  const words = { '¼': 'ربع حزب', '1/4': 'ربع حزب', '½': 'نصف حزب', '1/2': 'نصف حزب', '¾': 'ثلاثة أرباع حزب', '3/4': 'ثلاثة أرباع حزب', '1': 'حزب واحد', '2': 'حزبين' };
  if (words[v]) return words[v];
  const k = +v;
  if (k >= 3 && k <= 10) return v + ' أحزاب';
  if (k > 10) return v + ' حزبًا';
  return v + ' حزب';
}
export function fillAmount(text, n) {
  if (!text) return text;
  return text.split('{h}').join(hizbAr(n)).split('{n}').join(n || '¼');
}

export function catalogItem(id) {
  return CATALOG.find((c) => c.id === id);
}

export function goalFromCatalog(c, extra = {}) {
  return {
    id: c.id + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
    catalogId: c.id,
    name: null,
    freq: c.freq,
    perWeek: c.perWeek || null,
    days: c.days || null,
    target: c.target || '',
    unit: null,
    archived: false,
    ...extra,
  };
}
