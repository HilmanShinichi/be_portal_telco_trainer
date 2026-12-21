# be_portal_telco_trainer

Dummy API backend untuk **Portal Telco Self-Care**, dibangun dengan **NestJS modular**. Semua endpoint berada di bawah prefix global `api/v1/{controller}` dan datanya in-memory (restart server untuk reset).

## Menjalankan

```bash
npm install
npm run start:dev   # watch mode, http://localhost:3000/api/v1
npm run build       # compile ke dist/
npm run start:prod  # node dist/main.js
```

Salin `.env.example` menjadi `.env` bila ingin mengubah `PORT` atau `CORS_ORIGINS`.

## Modul & endpoint

| Module | Controller | Endpoint (`/api/v1/...`) |
| --- | --- | --- |
| `auth` | `AuthController` | `POST /auth/register`, `POST /auth/otp/request`, `POST /auth/verify-otp`, `POST /auth/login`, `POST /auth/logout` |
| `dashboard` | `DashboardController` | `GET /dashboard/msisdn`, `GET /dashboard/usage?msisdn=...` |
| `packages` | `PackagesController` | `GET /packages`, `PATCH /packages/:id/favorite` |
| `wallet` | `WalletController` | `GET /wallet/balance`, `GET /wallet/transactions`, `POST /wallet/payments` |
| `vouchers` | `VouchersController` | `POST /vouchers/redeem` |
| `profile` | `ProfileController` | `GET /profile`, `PATCH /profile`, `GET /profile/family`, `PATCH /profile/family/:id` |
| `sim` | `SimController` | `GET /sim/numbers`, `POST /sim/orders`, `GET /sim/orders/:id/tracking`, `POST /sim/orders/:id/activate` |

`GET /api/v1` mengembalikan info API.

## Format response (envelope)

Semua response sukses dibungkus oleh `ResponseEnvelopeInterceptor`:

```json
{
  "status": "successfully",
  "message": "Get data kuota success",
  "data": { }
}
```

`message` diatur per endpoint lewat decorator `@ApiMessage('...')` (contoh: `GET /dashboard/usage` → `"Get data kuota success"`). Semua error dibungkus `ApiExceptionFilter` dengan bentuk konsisten:

```json
{
  "status": "failed",
  "message": "Nomor MSISDN tidak ditemukan.",
  "data": null
}
```

Status HTTP tetap sesuai (400/401/404/409/422). Frontend membuka field `data` secara otomatis di `src/app/baseApi.ts`.

## Bahasa (`Accept-Language`)

Backend mendukung dua bahasa: **Indonesia (`id`, default)** dan **Inggris (`en`)**. Respons mengikuti header `Accept-Language` (mis. `en`, `en-US,en;q=0.9`); tanpa header atau `id` output tetap berbahasa Indonesia.

- Pesan error/validasi di `ApiExceptionFilter` diterjemahkan lewat `src/common/i18n/localize.ts` (`localizeMessage`).
- Isi `data` pada response sukses (pesan dalam `data.message`, label/tipe nomor, deskripsi paket, judul transaksi, peran keluarga, langkah pelacakan) diterjemahkan lewat `localizeDataValue` di `ResponseEnvelopeInterceptor`.
- `message` envelope luar dari `@ApiMessage('...')` tetap seperti didekorasi (mis. `"Get data kuota success"`), tidak berubah mengikuti bahasa.

## Struktur

```
src/
├─ main.ts                      # bootstrap: prefix api/v1, CORS, ValidationPipe
├─ app.module.ts
├─ app.controller.ts
├─ common/data/                 # DataStoreService (dummy in-memory) + DataModule
├─ common/http/                 # ResponseEnvelopeInterceptor, ApiExceptionFilter, @ApiMessage
├─ common/i18n/                 # localize.ts (id/en untuk error, inner message, data dummy)
├─ auth/                        # controller, service, dto/, module
├─ dashboard/
├─ packages/
├─ wallet/
├─ vouchers/
├─ profile/
└─ sim/
```

Validasi request memakai `class-validator` + `ValidationPipe` global. Pesan error default berbahasa Indonesia, lalu diterjemahkan ke Inggris oleh `ApiExceptionFilter` bila `Accept-Language: en` (format `{ message: string }` agar cocok dengan frontend).

## Aturan data sensitif

- Password hanya divalidasi panjang minimum di DTO; tidak disimpan.
- NIK/KK hanya divalidasi format 16 digit; tidak disimpan di store.
- Login demo menyetel cookie sesi `telco_session` dengan `HttpOnly` (bukan localStorage).

## Kredensial demo

- Nomor: `081234567890` (line lain: `081399881122`, `085244110099`).
- Password: minimal 8 karakter (mis. `Telco!2026`), OTP: `123456`.
- Voucher: `TELCO2026EXTRA` (sukses), `EXPIRED2026` (kedaluwarsa).
- Aktivasi kartu: NIK & KK 16 digit angka apa pun.
