# Smart Brokers — Insurance OS (MVP)

Монголын даатгалын брокерийн B2B үйл ажиллагааны нэгдсэн систем. Next.js 15 (App Router) + TypeScript + Tailwind + Prisma + PostgreSQL.

## Боломжууд

- **Нэвтрэлт ба эрхийн систем** — JWT cookie session, 6 төрлийн эрх (SUPER_ADMIN, BROKER_ADMIN, BRANCH_MANAGER, AGENT, FINANCE, INSURER_VIEWER), цэс болон үйлдэл бүр эрхээр шүүгдэнэ.
- **Хянах самбар** — 6 KPI, борлуулалт/статус/компани/салбар/агент/ангиллын 6 график (Recharts), огнооны шүүлтүүр.
- **Гэрээ** — 7 алхамт wizard, тооцооллын задаргаа, жагсаалт (хайлт, 8 шүүлтүүр, хуудаслалт, CSV экспорт), дэлгэрэнгүй, цуцлах/устгах (эрхээр), mock PDF.
- **Авто даатгал** — регистр + улсын дугаарын лавлагаа (mock API), мотор/туршлага/чиргүүл/хамтран жолоодогчийн тооцоолол.
- **Үнэ тооцох хөдөлгүүр** — FIXED, PERCENT_OF_VALUATION, DURATION_BASED, VEHICLE_BASED; min/max хязгаар; бүтээгдэхүүн → глобал шимтгэл/комиссын дүрэм.
- **Төлбөр** — QPay mock нэхэмжлэх + QR модал, «Төлсөн гэж тэмдэглэх (демо)» товч → гэрээ ACTIVE + даатгалын гэрээний дугаар (mock insurer API), баримт (mock).
- **Буцаалт** — хүсэлт → зөвшөөрөх/татгалзах/олгох (FINANCE+), гэрээ REFUNDED.
- **Нөхөн төлбөр** — SUBMITTED → REVIEWING → APPROVED/REJECTED → PAID урсгал.
- **Тайлан** — 7 төрөл (борлуулалт, санхүү, компани, салбар-зорилт, агент, платформ шимтгэл, комисс) + CSV.
- **Бусад** — харилцагч/тээвэр/компани/салбар/хэрэглэгчийн CRUD, бүтээгдэхүүн ба ангилал, CSV импорт, төрийн үйлчилгээний 5 mock лавлагаа, тохиргоо (Setting), аудит лог.

## Суулгах

```bash
npm install                # postinstall дээр prisma generate ажиллана
cp .env.example .env       # DATABASE_URL, AUTH_SECRET тохируулна
npx prisma db push         # эсвэл: npm run db:migrate
npm run db:seed            # демо өгөгдөл (6 компани, 4 салбар, 100 гэрээ…)
npm run dev                # http://localhost:3000
```

> Тэмдэглэл: энэ репо нь хязгаарлагдмал орчинд `prisma generate --no-engine`-ээр бэлтгэгдсэн. Та өөрийн орчинд энгийнээр `npx prisma generate` ажиллуулахад хангалттай.

## Демо хэрэглэгчид (нууц үг бүгд `Demo1234`)

| Имэйл | Эрх |
|---|---|
| admin@smartbrokers.mn | SUPER_ADMIN |
| broker@smartbrokers.mn | BROKER_ADMIN |
| manager@smartbrokers.mn | BRANCH_MANAGER |
| agent1@smartbrokers.mn | AGENT |
| finance@smartbrokers.mn | FINANCE |
| insurer@smartbrokers.mn | INSURER_VIEWER |

## Mock интеграцууд (солиход бэлэн адаптерууд)

| Адаптер | Файл | Бодит хувилбарт |
|---|---|---|
| Иргэний лавлагаа | `src/lib/mock/citizen.ts`, `/api/mock/citizen` | ХУР API |
| Тээврийн лавлагаа | `src/lib/mock/vehicle.ts`, `/api/mock/vehicle` | АТҮТ API |
| QPay | `src/lib/mock/qpay.ts` | QPay v2 invoice + webhook |
| Даатгагчийн поlicy | `src/lib/mock/insurer.ts` | Компани тус бүрийн API |

Регистрийн mock формат: `АА12345678` (2 кирилл + 8 цифр). Улсын дугаар: `1234УБА` (4 цифр + 3 кирилл). Зөв форматтай ямар ч утга детерминист mock үр дүн буцаана.

## MVP-ийн хялбарчлал

- Хавсралт — зөвхөн мета мэдээлэл (бодит файл storage байхгүй).
- PDF/баримт — хэвлэхэд бэлэн HTML (mock).
- Excel экспорт — CSV (UTF-8 BOM, Excel-д шууд нээгдэнэ).
- Имэйл/SMS мэдэгдэл — тохиргооны түвшинд (илгээлт демо).

## Бүтэц

```
prisma/schema.prisma   # бүх модель
prisma/seed.ts         # демо өгөгдөл
src/lib/               # auth, rbac, premium (үнэ тооцох хөдөлгүүр), mock адаптерууд
src/app/(app)/         # модулиуд: dashboard, contracts, auto-insurance, payments, refunds,
                       # claims, reports, fees, products, customers, vehicles, companies,
                       # branches, users, import, settings, audit, gov-services
src/app/api/           # CSV экспорт, mock PDF/баримт, mock лавлагаанууд
```
