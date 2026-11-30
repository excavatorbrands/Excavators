import urdu from './ur.json';
import { getLanguage } from './language.js';

const byLowerCase = new Map(Object.entries(urdu).map(([english, translation]) => [english.toLowerCase(), translation]));
const lookup = text => Object.hasOwn(urdu, text) ? urdu[text] : byLowerCase.get(text.toLowerCase());
const label = name => lookup(name) || name;

const patterns = [
  [/^(\d+) of (\d+) models?$/i, (_, shown, total) => `${total} میں سے ${shown} ماڈلز`],
  [/^(\d+) of (\d+) manufacturers$/i, (_, shown, total) => `${total} میں سے ${shown} برانڈز`],
  [/^(\d+) (models?|manufacturers|listings?|brands?)$/i, (_, count, category) => `${count} ${label(category)}`],
  [/^(\d+) \/ (\d+) Machines Selected$/i, (_, selected, limit) => `${limit} میں سے ${selected} مشینیں منتخب ہیں`],
  [/^There are no (.+) excavator examples in the current sample dataset\.$/i, (_, size) => `موجودہ فہرست میں ${label(size)} ایکسکیویٹر کی کوئی مثال نہیں۔`],
  [/^(\d+) brands? · (\d+) models?$/i, (_, brands, models) => `${brands} برانڈز · ${models} ماڈلز`],
  [/^(\d+) shown · (\d+) of (\d+) models?$/i, (_, shown, matches, total) => `${shown} دکھائے گئے · ${total} میں سے ${matches} ماڈلز`],
  [/^See more brands \((\d+)\)$/i, (_, number) => `مزید برانڈز دیکھیں (${number})`],
  [/^View (.+) (details|models?|slide)$/i, (_, subject, action) => `${subject} ${action === 'details' ? 'کی تفصیلات' : action === 'slide' ? 'کی تصویر' : 'کے ماڈلز'} دیکھیں`],
  [/^Explore (.+) excavators$/i, (_, brand) => `${label(brand)} کے ایکسکیویٹرز دیکھیں`],
  [/^(.+) excavator models$/i, (_, brand) => `${label(brand)} کے ایکسکیویٹر ماڈلز`],
  [/^(Previous|Next) (.+) model$/i, (_, step, brand) => `${label(brand)} کا ${label(step)} ماڈل`],
  [/^Scroll (.+) models (left|right)$/i, (_, brand, side) => `${label(brand)} کے ماڈلز ${side === 'left' ? 'دائیں' : 'بائیں'} طرف اسکرول کریں`],
  [/^Remove (.+)$/, (_, model) => `${model} ہٹائیں`],
  [/^Illustration of the (.+) machine class$/i, (_, category) => `${label(category)} کی مثالی تصویر`],
  [/^Illustrative equipment for (.+)$/i, (_, industry) => `${label(industry)} کے لیے نمائشی مشینری`],
  [/^(.+) application video$/i, (_, industry) => `${label(industry)} کے استعمال کی ویڈیو`],
  [/^(Price quotation|Booking request|Order enquiry) — (.+)$/, (_, action, subject) => `${label(action)} — ${subject}`],
  [/^How do I confirm the exact specifications for the (.+)\?$/, (_, model) => `${model} کی درست خصوصیات کی تصدیق کیسے کروں؟`],
  [/^Catalog listing for (.+)\. Confirm local configuration, specifications and stock with the Iron Crest team\.$/, (_, model) => `${model} کیٹلاگ میں درج ہے۔ مقامی ترتیب، خصوصیات اور اسٹاک کی آئرن کریسٹ سے تصدیق کریں۔`],
  [/^(We could not send your enquiry[^+]+|For privacy questions[^+]+|Questions about these Terms[^+]+) (\+92[\d ]+)(\..*)$/, (original, lead, phone, tail) => {
    const opening = lookup(lead);
    if (!opening) return original;
    if (tail.includes('verified postal address')) return `${opening} ${phone}۔ تصدیق شدہ ڈاک کا پتہ اور رازداری سے متعلق باضابطہ رابطے کی تفصیلات ابھی فراہم نہیں کی گئیں۔ قانونی ضرورت ہو تو اشاعت سے پہلے یہاں درج کریں۔`;
    if (tail.includes('verified registered entity')) return `${opening} ${phone}۔ رجسٹرڈ ادارے کا تصدیق شدہ نام اور ڈاک کا پتہ ابھی فراہم نہیں کیے گئے۔ قانونی ضرورت ہو تو اشاعت سے پہلے یہاں درج کریں۔`;
    return `${opening} ${phone}۔`;
  }],
  [/^(.+) Excavators \| Iron Crest$/, (_, name) => `${label(name)} ایکسکیویٹرز | آئرن کریسٹ`],
  [/^(.+) \| Iron Crest$/, (_, heading) => `${heading} | آئرن کریسٹ`],
  [/^Browse the (.+) model lineup and check pricing and availability with Iron Crest\.$/, (_, name) => `${label(name)} کے ماڈلز دیکھیں اور آئرن کریسٹ سے قیمت اور دستیابی معلوم کریں۔`],
  [/^Explore (.+) details, pricing, booking and order enquiries\.$/, (_, name) => `${name} کی تفصیلات، قیمت، بکنگ اور آرڈر کی معلومات دیکھیں۔`],
  [/^Hi Iron Crest, I'd like to ask about the (.+)\.$/, (_, name) => `السلام علیکم، میں ${name} کے بارے میں پوچھنا چاہتا ہوں۔`],
  [/^Hi Iron Crest, I'd like help with excavator parts or service\.$/, () => 'السلام علیکم، مجھے ایکسکیویٹر کے پرزوں یا سروس کے بارے میں مدد چاہیے۔'],
];

export function translateUrdu(value) {
  const key = value.trim().replace(/\s+/g, ' ');
  if (!/[A-Za-z]/.test(key)) return value;
  const match = lookup(key);
  if (match !== undefined) return match;
  for (const [pattern, render] of patterns) {
    const captures = key.match(pattern);
    if (captures) return render(...captures);
  }
  return value;
}

export const t = value => getLanguage() === 'ur' && typeof value === 'string' ? translateUrdu(value) : value;

// Keep the original brand and model identifiers searchable in both languages.
export function searchableText(...values) {
  return [...values, ...values.map(translateUrdu)].join(' ').toLowerCase();
}
