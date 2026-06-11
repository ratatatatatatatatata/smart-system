/**
 * Mock adapter for the national citizen registry (ХУР style lookup).
 * Replace `lookupCitizen` with a real API client later — keep the same interface.
 */
export type CitizenLookupResult = {
  registerNumber: string;
  firstName: string;
  lastName: string;
  phone: string;
  address: string;
};

const FIRST = ["Бат-Эрдэнэ", "Сараа", "Тэмүүлэн", "Номин", "Ганзориг", "Энхжин", "Мөнхбат", "Анужин", "Билгүүн", "Хулан"];
const LAST = ["Болд", "Дорж", "Цэрэн", "Ганбаатар", "Очир", "Сүхбат", "Жаргал", "Мөнх", "Эрдэнэ", "Баяр"];
const DISTRICTS = ["БЗД", "СБД", "ХУД", "СХД", "ЧД", "БГД"];

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

export async function lookupCitizen(registerNumber: string): Promise<CitizenLookupResult | null> {
  const rn = registerNumber.trim().toUpperCase();
  if (!/^[А-ЯЁӨҮA-Z]{2}\d{8}$/.test(rn)) return null;
  await new Promise((r) => setTimeout(r, 400)); // simulate network
  const h = hash(rn);
  return {
    registerNumber: rn,
    firstName: FIRST[h % FIRST.length],
    lastName: LAST[(h >> 3) % LAST.length],
    phone: `99${String(100000 + (h % 900000)).slice(0, 6)}`,
    address: `Улаанбаатар, ${DISTRICTS[h % DISTRICTS.length]}, ${1 + (h % 20)}-р хороо, ${1 + (h % 120)}-р байр`,
  };
}
