# Frontend - ERTE Dashboard

Frontend dashboard untuk sistem manajemen RT/RW menggunakan Next.js 15.

## Tech Stack

- **Framework**: Next.js 15 dengan App Router
- **UI**: React 19, TailwindCSS
- **State Management**: Zustand
- **Data Fetching**: TanStack React Query
- **Form**: React Hook Form + Zod
- **Charts**: Recharts
- **Icons**: Lucide React

## Instalasi

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.local.example .env.local

# Jalankan development server
npm run dev
```

## Struktur Folder

```
src/
├── app/                    # App Router pages
│   ├── (auth)/            # Auth pages (login, register)
│   ├── dashboard/         # Dashboard page
│   ├── members/           # Warga management
│   ├── bills/             # Iuran management
│   ├── cash-balance/      # Saldo kas
│   ├── withdrawals/       # Penarikan dana
│   ├── news/              # Berita & kegiatan
│   ├── important-numbers/ # Nomor penting
│   ├── tickets/           # Laporan warga
│   ├── settings/          # Pengaturan
│   └── profile/           # Profil user
├── components/
│   ├── layout/            # Layout components (Sidebar, Header)
│   └── ui/                # Reusable UI components
├── hooks/                 # Custom React hooks
├── lib/                   # Utilities, API client, store
└── types/                 # TypeScript types
```

## Environment Variables

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
NEXT_PUBLIC_APP_NAME=ERTE
```

## Available Scripts

- `npm run dev` - Development server
- `npm run build` - Production build
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## Fitur

- ✅ Dashboard dengan statistik dan grafik
- ✅ Manajemen data warga (CRUD)
- ✅ Manajemen iuran dan pembayaran
- ✅ Pengelolaan saldo kas RT
- ✅ Penarikan dana ke rekening bank
- ✅ Berita dan kegiatan RT
- ✅ Daftar nomor penting
- ✅ Sistem tiket/laporan warga
- ✅ Pengaturan profil dan sistem
- ✅ Responsive design
- ✅ Dark mode ready (coming soon)

## Default Login

```
Email: admin@erte.id
Password: password
```
