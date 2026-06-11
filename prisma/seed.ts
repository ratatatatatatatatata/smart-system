/* Seed data for Smart Brokers Insurance OS (demo). Run: npm run db:seed */
import { PrismaClient, ContractStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

// deterministic pseudo-random
let seedState = 42;
function rnd() {
  seedState = (seedState * 1103515245 + 12345) % 2147483648;
  return seedState / 2147483648;
}
const pick = <T,>(arr: T[]): T => arr[Math.floor(rnd() * arr.length)];
const between = (a: number, b: number) => Math.floor(a + rnd() * (b - a));

const LAST_NAMES = ["Бат", "Болд", "Дорж", "Ганбат", "Сүхбат", "Энхбат", "Төмөр", "Очир", "Жаргал", "Нямдорж"];
const FIRST_NAMES = ["Анар", "Билгүүн", "Цэцэг", "Хулан", "Тэмүүлэн", "Сараа", "Мөнхзул", "Номин", "Идэр", "Золбоо", "Ариунаа", "Бямба"];
const BRANDS: [string, string[]][] = [
  ["Toyota", ["Prius", "Land Cruiser", "Camry", "RAV4"]],
  ["Hyundai", ["Sonata", "Tucson", "Elantra"]],
  ["Nissan", ["X-Trail", "Patrol"]],
  ["Lexus", ["RX450", "LX570"]],
  ["Kia", ["Sportage", "K5"]],
];
const CYR = "АБВГДЕЁЖЗИКЛМНОӨПРСТУҮХЦЧШЭЮЯ";

async function main() {
  console.log("Seeding…");

  // ── wipe (idempotent re-seed)
  await prisma.attachment.deleteMany();
  await prisma.claim.deleteMany();
  await prisma.refund.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.contract.deleteMany();
  await prisma.pricingRule.deleteMany();
  await prisma.platformFeeRule.deleteMany();
  await prisma.commissionRule.deleteMany();
  await prisma.insuranceProduct.deleteMany();
  await prisma.insuranceSubcategory.deleteMany();
  await prisma.insuranceCategory.deleteMany();
  await prisma.vehicle.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.user.deleteMany();
  await prisma.branch.deleteMany();
  await prisma.insuranceCompany.deleteMany();
  await prisma.setting.deleteMany();

  const passwordHash = await bcrypt.hash("Demo1234", 10);

  // ── insurance companies (6)
  const companyNames = ["Монре Даатгал", "Тэнгэр Даатгал", "Бодь Даатгал", "Хаан Даатгал", "Ард Даатгал", "Номин Даатгал"];
  const companies = [];
  for (const name of companyNames) {
    companies.push(await prisma.insuranceCompany.create({
      data: { name, contactPerson: `${pick(LAST_NAMES)} ${pick(FIRST_NAMES)}`, phone: `7000${between(1000, 9999)}`, email: `info@${name.split(" ")[0].toLowerCase()}.mn`.replace(/[^\x00-\x7F@.a-z]/g, "x") },
    }));
  }

  // ── branches (4)
  const branchDefs = [
    { name: "Төв салбар", address: "СБД, Их тойруу 15", salesTarget: 400_000_000 },
    { name: "Хан-Уул салбар", address: "ХУД, 19-р хороолол", salesTarget: 250_000_000 },
    { name: "Баянзүрх салбар", address: "БЗД, 13-р хороолол", salesTarget: 220_000_000 },
    { name: "Дархан салбар", address: "Дархан-Уул, 7-р баг", salesTarget: 150_000_000 },
  ];
  const branches = [];
  for (const b of branchDefs) {
    branches.push(await prisma.branch.create({ data: { ...b, phone: `7011${between(1000, 9999)}` } }));
  }

  // ── demo role users
  const admin = await prisma.user.create({ data: { name: "Систем Админ", email: "admin@smartbrokers.mn", passwordHash, role: "SUPER_ADMIN" } });
  await prisma.user.create({ data: { name: "Брокер Админ", email: "broker@smartbrokers.mn", passwordHash, role: "BROKER_ADMIN" } });
  const manager = await prisma.user.create({ data: { name: "Салбарын Менежер", email: "manager@smartbrokers.mn", passwordHash, role: "BRANCH_MANAGER", branchId: branches[0].id } });
  await prisma.branch.update({ where: { id: branches[0].id }, data: { managerId: manager.id } });
  await prisma.user.create({ data: { name: "Санхүү Мэргэжилтэн", email: "finance@smartbrokers.mn", passwordHash, role: "FINANCE" } });
  await prisma.user.create({ data: { name: "Даатгагч Хянагч", email: "insurer@smartbrokers.mn", passwordHash, role: "INSURER_VIEWER", insurerId: companies[0].id } });

  // ── agents (10), agent1 is a demo login
  const agents = [];
  for (let i = 1; i <= 10; i++) {
    agents.push(await prisma.user.create({
      data: {
        name: `${pick(LAST_NAMES)} ${pick(FIRST_NAMES)}`,
        email: `agent${i}@smartbrokers.mn`, passwordHash, role: "AGENT",
        branchId: branches[i % branches.length].id, phone: `99${between(100000, 999999)}`,
      },
    }));
  }

  // ── categories & subcategories
  const catAuto = await prisma.insuranceCategory.create({ data: { name: "Авто тээврийн даатгал", isVehicle: true, sortOrder: 1 } });
  const catProperty = await prisma.insuranceCategory.create({ data: { name: "Эд хөрөнгийн даатгал", sortOrder: 2 } });
  const catHealth = await prisma.insuranceCategory.create({ data: { name: "Гэнэтийн осол, эрүүл мэнд", sortOrder: 3 } });
  const catTravel = await prisma.insuranceCategory.create({ data: { name: "Аяллын даатгал", sortOrder: 4 } });
  const subDriver = await prisma.insuranceSubcategory.create({ data: { name: "Жолоочийн хариуцлага", categoryId: catAuto.id } });
  const subKasko = await prisma.insuranceSubcategory.create({ data: { name: "Каско", categoryId: catAuto.id } });
  const subHome = await prisma.insuranceSubcategory.create({ data: { name: "Орон сууц", categoryId: catProperty.id } });
  await prisma.insuranceSubcategory.create({ data: { name: "Үл хөдлөх хөрөнгө", categoryId: catProperty.id } });

  // ── products
  const products = [];
  // VEHICLE_BASED driver liability per company
  for (const c of companies.slice(0, 4)) {
    const p = await prisma.insuranceProduct.create({
      data: {
        name: "Жолоочийн хариуцлагын даатгал", companyId: c.id,
        categoryId: catAuto.id, subcategoryId: subDriver.id,
        pricingType: "VEHICLE_BASED", basePremium: 33000, minPremium: 33000, maxPremium: 250000,
        durations: [1], isVehicle: true,
        description: "Жолоочийн хариуцлагын албан журмын даатгал (мотор багтаамжаар тооцно).",
      },
    });
    await prisma.pricingRule.createMany({
      data: [
        { productId: p.id, label: "0–1500cc", rule: { engineFrom: 0, engineTo: 1500, multiplier: 1 } },
        { productId: p.id, label: "1501–2500cc", rule: { engineFrom: 1501, engineTo: 2500, multiplier: 1.2 } },
        { productId: p.id, label: "2501cc+", rule: { engineFrom: 2501, engineTo: 99999, multiplier: 1.4 } },
      ],
    });
    products.push(p);
  }
  // KASKO percent of valuation
  for (const c of companies.slice(0, 3)) {
    products.push(await prisma.insuranceProduct.create({
      data: {
        name: "Каско даатгал", companyId: c.id, categoryId: catAuto.id, subcategoryId: subKasko.id,
        pricingType: "PERCENT_OF_VALUATION", premiumRate: 1.8, minPremium: 150000,
        durations: [1, 2, 3], isVehicle: true, description: "Тээврийн хэрэгслийн бүрэн даатгал.",
      },
    }));
  }
  // Property percent
  for (const c of companies.slice(1, 5)) {
    products.push(await prisma.insuranceProduct.create({
      data: {
        name: "Орон сууцны даатгал", companyId: c.id, categoryId: catProperty.id, subcategoryId: subHome.id,
        pricingType: "PERCENT_OF_VALUATION", premiumRate: 0.35, minPremium: 50000,
        durations: [1, 2, 3], description: "Орон сууц, эд хөрөнгийн даатгал.",
      },
    }));
  }
  // Health fixed
  for (const c of companies.slice(2, 6)) {
    products.push(await prisma.insuranceProduct.create({
      data: {
        name: "Гэнэтийн ослын даатгал", companyId: c.id, categoryId: catHealth.id,
        pricingType: "FIXED", basePremium: 120000, durations: [1],
        description: "Гэнэтийн осол, гэмтлийн даатгал.",
      },
    }));
  }
  // Travel duration-based
  const travel = await prisma.insuranceProduct.create({
    data: {
      name: "Аяллын даатгал", companyId: companies[5].id, categoryId: catTravel.id,
      pricingType: "DURATION_BASED", premiumRate: 0.6, minPremium: 40000,
      durations: [1, 2, 3], description: "Гадаад, дотоод аяллын даатгал.",
    },
  });
  await prisma.pricingRule.createMany({
    data: [
      { productId: travel.id, label: "1 жил", rule: { durationYears: 1, multiplier: 1 } },
      { productId: travel.id, label: "2 жил", rule: { durationYears: 2, multiplier: 1.8 } },
      { productId: travel.id, label: "3 жил", rule: { durationYears: 3, multiplier: 2.5 } },
    ],
  });
  products.push(travel);

  // ── fee & commission rules (global)
  await prisma.platformFeeRule.create({ data: { name: "Глобал платформ шимтгэл", feeType: "PERCENT", value: 5 } });
  await prisma.commissionRule.create({ data: { name: "Глобал комисс", brokerPct: 10, agentPct: 3, insurerPct: 12 } });

  // ── customers (30) & vehicles (20)
  const customers = [];
  for (let i = 0; i < 30; i++) {
    customers.push(await prisma.customer.create({
      data: {
        lastName: pick(LAST_NAMES), firstName: pick(FIRST_NAMES),
        registerNumber: `${CYR[i % CYR.length]}${CYR[(i + 7) % CYR.length]}${String(10000000 + i * 137 + between(0, 99)).slice(0, 8)}`,
        phone: `99${between(100000, 999999)}`, type: rnd() < 0.85 ? "INDIVIDUAL" : "COMPANY",
        address: `УБ, ${pick(["СБД", "ХУД", "БЗД", "ЧД", "СХД"])}, ${between(1, 20)}-р хороо`,
      },
    }));
  }
  const vehicles = [];
  for (let i = 0; i < 20; i++) {
    const [brand, models] = pick(BRANDS);
    const customer = customers[i];
    vehicles.push(await prisma.vehicle.create({
      data: {
        plateNumber: `${between(1000, 9999)}У${CYR[i % CYR.length]}${CYR[(i + 3) % CYR.length]}`,
        brand, model: pick(models), year: between(2008, 2024),
        engineCapacity: pick([1500, 1800, 2000, 2500, 3500, 4600]),
        hasTrailer: rnd() < 0.1, customerId: customer.id, ownerRegister: customer.registerNumber,
        inspectionPassed: rnd() < 0.85, taxPaid: rnd() < 0.8, hasFines: rnd() < 0.2,
        color: pick(["Цагаан", "Хар", "Саарал", "Мөнгөлөг", "Хөх"]),
      },
    }));
  }

  // ── 100 contracts over the last ~100 days
  const STATUS_POOL: ContractStatus[] = [
    "ACTIVE", "ACTIVE", "ACTIVE", "ACTIVE", "ACTIVE", "PAID", "PAID",
    "PENDING_PAYMENT", "DRAFT", "CANCELLED", "EXPIRED", "REFUNDED",
  ];
  let seq = 0;
  const allContracts = [];
  for (let i = 0; i < 100; i++) {
    seq++;
    const product = pick(products);
    const customer = pick(customers);
    const isVeh = product.isVehicle;
    const vehicle = isVeh ? pick(vehicles) : null;
    const branch = pick(branches);
    const agent = pick(agents);
    const status = pick(STATUS_POOL);
    const durationYears = pick(product.durations);
    const valuation = product.pricingType === "PERCENT_OF_VALUATION"
      ? between(8, 120) * 1_000_000
      : product.pricingType === "VEHICLE_BASED" ? between(10, 40) * 1_000_000 : between(5, 30) * 1_000_000;

    // simplified premium math mirroring lib/premium.ts
    let premium = 0;
    const rate = Number(product.premiumRate);
    if (product.pricingType === "FIXED") premium = Number(product.basePremium) * durationYears;
    else if (product.pricingType === "PERCENT_OF_VALUATION") premium = (valuation * rate / 100) * durationYears;
    else if (product.pricingType === "DURATION_BASED") premium = (valuation * rate / 100) * (durationYears === 1 ? 1 : durationYears === 2 ? 1.8 : 2.5);
    else {
      const cc = vehicle?.engineCapacity ?? 1500;
      premium = Number(product.basePremium) * (cc > 2500 ? 1.4 : cc > 1500 ? 1.2 : 1) * durationYears;
    }
    premium = Math.max(premium, Number(product.minPremium));
    if (product.maxPremium) premium = Math.min(premium, Number(product.maxPremium));
    premium = Math.round(premium);
    const platformFee = Math.round(premium * 0.05);
    const brokerCommission = Math.round(premium * 0.10);
    const totalPayment = premium + platformFee;

    const createdAt = new Date(Date.now() - between(0, 100) * 86_400_000 - between(0, 86_400_000));
    const startDate = new Date(createdAt);
    const endDate = new Date(startDate);
    endDate.setFullYear(endDate.getFullYear() + durationYears);
    const isPaidLike = ["PAID", "ACTIVE", "EXPIRED", "REFUNDED"].includes(status);

    const contract = await prisma.contract.create({
      data: {
        contractNumber: `SB-2026-${String(seq).padStart(6, "0")}`,
        policyNumber: isPaidLike ? `POL-2026-${String(seq).padStart(6, "0")}${between(100, 999)}` : null,
        status, companyId: product.companyId, categoryId: product.categoryId,
        subcategoryId: product.subcategoryId, productId: product.id,
        branchId: branch.id, agentId: agent.id, customerId: customer.id,
        vehicleId: vehicle?.id ?? null,
        valuationAmount: valuation, durationYears,
        premiumAmount: premium, platformFee, brokerCommission, totalPayment,
        startDate, endDate, createdAt,
        paidAt: isPaidLike ? new Date(createdAt.getTime() + between(1, 48) * 3_600_000) : null,
        meta: vehicle ? { engineCapacity: vehicle.engineCapacity, hasTrailer: vehicle.hasTrailer, driverExperienceYears: between(1, 20) } : undefined,
      },
    });
    allContracts.push(contract);

    // payments
    if (status !== "DRAFT") {
      await prisma.payment.create({
        data: {
          contractId: contract.id,
          invoiceNumber: `INV-SEED-${String(seq).padStart(6, "0")}`,
          amount: totalPayment, method: "QPAY",
          qrText: `0002010102126500MN_QPAY_MOCK|INV-SEED-${seq}|${totalPayment}`,
          status: isPaidLike ? "PAID" : "PENDING",
          paidAt: isPaidLike ? contract.paidAt : null,
          createdAt,
        },
      });
    }
  }

  // ── refunds (on refunded + a few pending)
  const refunded = allContracts.filter((c) => c.status === "REFUNDED");
  for (const c of refunded) {
    await prisma.refund.create({
      data: {
        contractId: c.id, amount: Number(c.totalPayment), reason: "Харилцагчийн хүсэлтээр гэрээ цуцлав",
        status: "PAID", requestedById: pick(agents).id, approvedById: admin.id, approvedAt: new Date(),
      },
    });
  }
  const activeForRefund = allContracts.filter((c) => c.status === "ACTIVE").slice(0, 3);
  for (const c of activeForRefund) {
    await prisma.refund.create({
      data: {
        contractId: c.id, amount: Math.round(Number(c.totalPayment) / 2),
        reason: "Хугацааны эхэнд цуцлах хүсэлт", status: "PENDING", requestedById: pick(agents).id,
      },
    });
  }

  // ── claims
  const claimable = allContracts.filter((c) => ["ACTIVE", "PAID", "EXPIRED"].includes(c.status)).slice(0, 8);
  const claimStatuses = ["SUBMITTED", "REVIEWING", "APPROVED", "REJECTED", "PAID"] as const;
  for (let i = 0; i < claimable.length; i++) {
    const c = claimable[i];
    await prisma.claim.create({
      data: {
        contractId: c.id, customerId: c.customerId,
        claimType: pick(["Зам тээврийн осол", "Хулгай", "Гал түймэр", "Усны гэмтэл"]),
        amount: between(500_000, 15_000_000),
        description: "Демо нөхөн төлбөрийн хүсэлт",
        status: claimStatuses[i % claimStatuses.length],
      },
    });
  }

  // ── settings
  await prisma.setting.upsert({ where: { key: "contract_numbering" }, update: { value: { prefix: "SB", seq } }, create: { key: "contract_numbering", value: { prefix: "SB", seq } } });
  await prisma.setting.upsert({
    where: { key: "company_profile" }, update: {},
    create: { key: "company_profile", value: { name: "Smart Brokers LLC", phone: "7011-0000", email: "hello@smartbrokers.mn", address: "Улаанбаатар, СБД" } },
  });

  console.log(`Done: ${companies.length} companies, ${branches.length} branches, ${agents.length} agents, ${customers.length} customers, ${vehicles.length} vehicles, ${allContracts.length} contracts.`);
}

main().finally(() => prisma.$disconnect());
