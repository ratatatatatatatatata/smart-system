/**
 * Mock adapter for the government vehicle registry lookup.
 * Replace with the real transport authority API later — keep the same interface.
 */
export type VehicleLookupResult = {
  plateNumber: string;
  ownerRegister: string;
  brand: string;
  model: string;
  year: number;
  vin: string;
  engineCapacity: number;
  vehicleType: string;
  inspectionPassed: boolean;
  taxPaid: boolean;
  hasFines: boolean;
  fineAmount: number;
  taxAmount: number;
};

const BRANDS: [string, string[]][] = [
  ["Toyota", ["Prius 30", "Land Cruiser 200", "Camry", "RAV4"]],
  ["Hyundai", ["Sonata", "Tucson", "Santa Fe"]],
  ["Lexus", ["RX 350", "LX 570"]],
  ["Nissan", ["X-Trail", "Patrol"]],
  ["Kia", ["K5", "Sorento"]],
];
const TYPES = ["Суудлын", "Жийп", "Ачааны", "Микро автобус"];

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) >>> 0;
  return h;
}

export async function lookupVehicle(plateNumber: string): Promise<VehicleLookupResult | null> {
  const pn = plateNumber.replace(/\s/g, "").toUpperCase();
  if (!/^\d{4}[А-ЯЁӨҮA-Z]{3}$/.test(pn)) return null;
  await new Promise((r) => setTimeout(r, 400));
  const h = hash(pn);
  const [brand, models] = BRANDS[h % BRANDS.length];
  const hasFines = h % 4 === 0;
  const taxPaid = h % 5 !== 0;
  return {
    plateNumber: pn,
    ownerRegister: `УК${String(10000000 + (h % 89999999)).slice(0, 8)}`,
    brand,
    model: models[(h >> 4) % models.length],
    year: 2008 + (h % 16),
    vin: `JT${h.toString(16).toUpperCase().padStart(15, "0").slice(0, 15)}`,
    engineCapacity: [1500, 1800, 2000, 2400, 2700, 3500, 4600][h % 7],
    vehicleType: TYPES[h % TYPES.length],
    inspectionPassed: h % 6 !== 0,
    taxPaid,
    hasFines,
    fineAmount: hasFines ? (1 + (h % 5)) * 50000 : 0,
    taxAmount: taxPaid ? 0 : 96000 + (h % 4) * 24000,
  };
}
