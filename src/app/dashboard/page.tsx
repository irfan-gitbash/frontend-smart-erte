"use client";

import { useState, useMemo } from "react";
import { DashboardLayout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import { useQuery } from "@tanstack/react-query";
import { dashboardApi } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import { useCashBalanceSummary } from "@/hooks/useCashBalance";
import { useBills, useBillStatistics, useBillTypes } from "@/hooks/useBills";
import { useMembers } from "@/hooks/useMembers";
import { ChevronRight, MapPin } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import type { Bill, Member } from "@/types";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";

export default function DashboardPage() {
  const [activeTicket, setActiveTicket] = useState(0);

  const { data: stats, isLoading } = useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => {
      const response = await dashboardApi.getStats();
      return response.data.data;
    },
  });

  // Sinkronisasi Saldo ERTE dari halaman Saldo Kas (cash-balance)
  const { data: cashSummary, isLoading: isCashLoading } =
    useCashBalanceSummary();
  const totalBalance = cashSummary?.total_balance ?? 0;
  const periodIncome = cashSummary?.period?.income ?? 0;
  const periodExpense = cashSummary?.period?.expense ?? 0;

  // Donut chart data for Iuran Rutin
  const iuranData = [
    { name: "Lunas", value: stats?.paid_bills || 65, color: "#1F8A70" },
    {
      name: "Belum Dibayar",
      value: stats?.unpaid_bills || 25,
      color: "#FCD34D",
    },
    {
      name: "Telat Bayar",
      value: stats?.overdue_bills || 10,
      color: "#EF4444",
    },
  ];

  // Line chart data for Saldo Kas (yearly)
  const saldoKasData = [
    { name: "Jan 2025", pemasukan: 15000, pengeluaran: 10000 },
    { name: "Feb 2025", pemasukan: 15000, pengeluaran: 11000 },
    { name: "Mar 2025", pemasukan: 14500, pengeluaran: 10500 },
    { name: "Apr 2025", pemasukan: 15500, pengeluaran: 11500 },
    { name: "Mei 2025", pemasukan: 16000, pengeluaran: 12000 },
    { name: "Jun 2025", pemasukan: 17000, pengeluaran: 13000 },
    { name: "Jul 2025", pemasukan: 18000, pengeluaran: 13500 },
    { name: "Agu 2025", pemasukan: 20000, pengeluaran: 14000 },
    { name: "Sep 2025", pemasukan: 22000, pengeluaran: 14500 },
    { name: "Okt 2025", pemasukan: 24000, pengeluaran: 15000 },
    { name: "Nov 2025", pemasukan: 26000, pengeluaran: 15500 },
    { name: "Des 2025", pemasukan: 28000, pengeluaran: 16000 },
  ];

  // Telat Bayar data - from Iuran Rutin (belum bayar untuk periode saat ini)
  // Menggunakan logika yang sama dengan halaman Iuran Rutin
  const currentPeriode = useMemo(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  }, []);

  // Fetch semua member
  const { data: allMembersData } = useMembers({ per_page: 9999 });
  // Fetch semua bills untuk periode saat ini
  const { data: currentBillsData } = useBills({
    per_page: 9999,
    periode: currentPeriode,
  });

  // Fetch statistik & bill types untuk mendapatkan nominal default iuran
  const { data: billStatsData } = useBillStatistics({
    periode: currentPeriode,
  });
  const { data: billTypesData } = useBillTypes();
  const defaultBillAmount = useMemo(() => {
    const billTypeInfo =
      billStatsData?.bill_type ??
      (billTypesData && billTypesData.length > 0 ? billTypesData[0] : null);
    return billTypeInfo?.amount ?? 0;
  }, [billStatsData, billTypesData]);

  // Build map warga_id -> Bill, lalu cari member yang belum bayar
  const telatBayarList = useMemo(() => {
    const allMembers = allMembersData?.data ?? [];
    const allBills = currentBillsData?.data ?? [];

    const billByMemberId = new Map<number, Bill>();
    allBills.forEach((bill) => {
      billByMemberId.set(bill.warga_id, bill);
    });

    const unpaidList: { name: string; amount: number; status: string }[] = [];
    allMembers.forEach((member: Member) => {
      const bill = billByMemberId.get(member.id);
      if (!bill) {
        // Tidak ada bill = belum bayar, gunakan nominal default dari bill type
        unpaidList.push({
          name: member.nama_lengkap ?? "Warga",
          amount: defaultBillAmount,
          status: "pending",
        });
      } else if (bill.status !== "paid") {
        // Bill ada tapi belum lunas (pending, overdue, partial)
        unpaidList.push({
          name: member.nama_lengkap ?? "Warga",
          amount: bill.amount - bill.paid_amount,
          status: bill.status,
        });
      }
    });

    return unpaidList;
  }, [allMembersData, currentBillsData, defaultBillAmount]);

  // Kepengurusan data
  const kepengurusan = stats?.officials || [
    { name: "Joni Malik", role: "Ketua RT", avatar: "/img/img-avatar.png" },
    { name: "Cindy", role: "Bendahara", avatar: "/img/img-avatar.png" },
  ];

  // Bank account data
  const bankAccount = stats?.bank_account || {
    bank: "BCA",
    name: "Elisa Subandono",
    number: "011191029800",
  };

  // Tickets/Laporan data
  const tickets = stats?.recent_tickets || [
    {
      id: 1,
      author: "Joni Malik",
      avatar: "/img/img-avatar.png",
      message:
        "Assalamualikum pak rete, saluran pam saya mampet mohon bantuannya tq",
      date: "20 April 2025 19:08",
      status: "Open",
    },
    {
      id: 2,
      author: "Asep Sunandar",
      avatar: "/img/img-avatar.png",
      message:
        "Pak RT, lampu jalan di depan rumah saya mati, mohon segera diperbaiki ya",
      date: "21 April 2025 08:30",
      status: "Open",
    },
    {
      id: 3,
      author: "Siti Aminah",
      avatar: "/img/img-avatar.png",
      message:
        "Ijin lapor pak, ada tetangga yang buang sampah sembarangan di selokan",
      date: "22 April 2025 14:15",
      status: "Process",
    },
  ];

  // RT Settings
  const rtSettings = stats?.rt_settings || {
    name: "Golden Hill Residence Sawanganan",
    address:
      "Jl. Amsar No.RT 01/06, Sawanganan, Kec. Sawanganan, Kota Bandung, Jawa Barat 40264",
  };

  // News data
  const news = stats?.recent_news || [
    {
      id: 1,
      title:
        "Dimohon untuk tidak parkir di area jalan umum agar tidak mengganggu ketertiban umum. Apabila ada ...",
      image: "/img/default-featured-image.png.jpg",
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>

        {/* Row 1: Iuran Rutin + Telat Bayar (Combined Card) */}
        <Card className="overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2">
            {/* Left Side - Iuran Rutin with Doughnut Chart */}
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Iuran Rutin
              </h3>
              <div className="flex items-center justify-center gap-8">
                {/* Doughnut Chart */}
                <div className="w-48 h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={iuranData}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={85}
                        paddingAngle={2}
                        dataKey="value"
                      >
                        {iuranData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                {/* Legend */}
                <div className="space-y-3">
                  {iuranData.map((item, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full flex-shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-sm text-gray-600">{item.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Side - Belum Bayar with Pink Background */}
            <div className="p-6 h-full min-h-[200px] flex flex-col justify-between items-start bg-soft-danger bg-unpaid">
              {/* Title with Badge */}
              <h5 className="text-lg font-semibold text-gray-900 mb-3">
                Belum Bayar{" "}
                <span className="bg-red-500 text-white text-xs font-bold rounded-full px-2 py-0.5 ml-1">
                  {telatBayarList.length}
                </span>
              </h5>

              {/* Scrollable List */}
              <div
                className="w-full mb-3 overflow-y-auto pr-2"
                style={{ maxHeight: "180px" }}
              >
                {telatBayarList.length === 0 ? (
                  <p className="text-sm text-gray-500 italic">
                    Semua warga sudah bayar periode ini.
                  </p>
                ) : (
                  <ul className="list-none p-0 m-0">
                    {telatBayarList.map((item: any, index: number) => (
                      <li key={index}>
                        <div className="flex items-center gap-2 mb-2">
                          {/* Avatar */}
                          <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0">
                            <Image
                              src="/img/img-avatar.png"
                              alt={item.name}
                              width={32}
                              height={32}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          {/* Name + Nominal */}
                          <div className="flex flex-col min-w-0 flex-1">
                            <small className="text-sm text-gray-700 truncate">
                              {item.name}
                            </small>
                            <small className="text-xs text-red-500 font-semibold">
                              {formatCurrency(item.amount)}
                            </small>
                          </div>
                          {/* Status Badge */}
                          <span
                            className={`ml-auto flex-shrink-0 text-[10px] font-medium rounded-full px-2 py-0.5 ${
                              item.status === "overdue"
                                ? "bg-red-100 text-red-700"
                                : item.status === "partial"
                                  ? "bg-yellow-100 text-yellow-700"
                                  : "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {item.status === "overdue"
                              ? "Tunggakan"
                              : item.status === "partial"
                                ? "Sebagian"
                                : "Belum Bayar"}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Cek Iuran Link with Arrow */}
              <Link href="/bills" className="btn-arrow">
                Cek Iuran
              </Link>
            </div>
          </div>
        </Card>

        {/* Row 2: Saldo Kas Chart */}
        <Card>
          <CardHeader className="flex flex-col gap-4">
            <div className="flex flex-row items-center justify-between">
              <CardTitle>Saldo Kas</CardTitle>
              <select className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary/20">
                <option value="yearly">Tahunan</option>
                <option value="monthly">Bulanan</option>
              </select>
            </div>
            {/* Saldo ERTE - Sinkronisasi dari Cash Balance */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-blue-50 rounded-lg p-4 text-center">
                <p className="text-sm text-gray-500 mb-1">Saldo ERTE</p>
                {isCashLoading ? (
                  <div className="h-7 w-32 bg-gray-200 animate-pulse rounded mx-auto"></div>
                ) : (
                  <p className="text-xl font-bold text-primary m-0">
                    {formatCurrency(totalBalance)}
                  </p>
                )}
              </div>
              <div className="bg-green-50 rounded-lg p-4 text-center">
                <p className="text-sm text-gray-500 mb-1">
                  Pemasukan Bulan Ini
                </p>
                {isCashLoading ? (
                  <div className="h-7 w-32 bg-gray-200 animate-pulse rounded mx-auto"></div>
                ) : (
                  <p className="text-xl font-bold text-green-600 m-0">
                    {formatCurrency(periodIncome)}
                  </p>
                )}
              </div>
              <div className="bg-red-50 rounded-lg p-4 text-center">
                <p className="text-sm text-gray-500 mb-1">
                  Pengeluaran Bulan Ini
                </p>
                {isCashLoading ? (
                  <div className="h-7 w-32 bg-gray-200 animate-pulse rounded mx-auto"></div>
                ) : (
                  <p className="text-xl font-bold text-red-500 m-0">
                    {formatCurrency(periodExpense)}
                  </p>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={saldoKasData}
                  margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient
                      id="colorPemasukan"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="5%" stopColor="#1F8A70" stopOpacity={0.1} />
                      <stop
                        offset="95%"
                        stopColor="#1F8A70"
                        stopOpacity={0.05}
                      />
                    </linearGradient>
                    <linearGradient
                      id="colorPengeluaran"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="5%" stopColor="#EF4444" stopOpacity={0.1} />
                      <stop
                        offset="95%"
                        stopColor="#EF4444"
                        stopOpacity={0.05}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={true}
                    horizontal={true}
                    stroke="#f0f0f0"
                  />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: "#6B7280" }}
                    tickLine={false}
                    axisLine={false}
                    tickMargin={10}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: "#6B7280" }}
                    tickFormatter={(value) =>
                      value === 0 ? "0" : value.toLocaleString("id-ID")
                    }
                    tickLine={false}
                    axisLine={false}
                    tickMargin={10}
                    domain={[0, 30000]}
                    ticks={[0, 5000, 10000, 15000, 20000, 25000, 30000]}
                  />
                  <Tooltip
                    formatter={(value: number) => formatCurrency(value)}
                    contentStyle={{
                      borderRadius: "8px",
                      border: "none",
                      boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                    }}
                  />
                  <Legend
                    verticalAlign="top"
                    height={36}
                    iconType="circle"
                    wrapperStyle={{ paddingTop: "0px", paddingBottom: "20px" }}
                  />
                  <Area
                    type="monotone"
                    dataKey="pemasukan"
                    name="Pemasukan"
                    stroke="#1F8A70"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorPemasukan)"
                    dot={{
                      r: 4,
                      fill: "white",
                      stroke: "#1F8A70",
                      strokeWidth: 2,
                    }}
                    activeDot={{
                      r: 6,
                      fill: "#1F8A70",
                      stroke: "white",
                      strokeWidth: 2,
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="pengeluaran"
                    name="Pengeluaran"
                    stroke="#EF4444"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorPengeluaran)"
                    dot={{
                      r: 4,
                      fill: "white",
                      stroke: "#EF4444",
                      strokeWidth: 2,
                    }}
                    activeDot={{
                      r: 6,
                      fill: "#EF4444",
                      stroke: "white",
                      strokeWidth: 2,
                    }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Row 3: Kepengurusan + Bank Account + Lapor RT */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Kepengurusan Card - Lime Green Background */}
          <div
            className="rounded-lg shadow border-0 overflow-hidden h-full"
            style={{ backgroundColor: "#BFDB38" }}
          >
            <div className="p-6">
              <h5 className="text-lg font-semibold text-gray-900 mb-4">
                Kepengurusan
              </h5>
              <div className="flex gap-3 overflow-x-auto pb-2">
                {kepengurusan.map((official: any, index: number) => (
                  <Link
                    key={index}
                    href="/members"
                    className="bg-white rounded-xl shadow p-4 text-center min-w-[140px] flex-shrink-0 hover:shadow-md transition-shadow no-underline"
                  >
                    <div className="w-16 h-16 mx-auto mb-3 relative rounded-full overflow-hidden aspect-square">
                      <Image
                        src={official.avatar || "/img/img-avatar.png"}
                        alt={official.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <h5 className="text-sm font-semibold text-primary mb-1">
                      {official.name}
                    </h5>
                    <p className="text-xs text-gray-500 m-0">
                      {official.role === "Ketua RT" ? "🎖️" : "💸"}{" "}
                      {official.role}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Akun Bank Penarikan */}
          <div className="rounded-lg shadow border-0 overflow-hidden bg-bankAccount h-full">
            <div className="p-6 h-full flex flex-col items-start justify-between z-10 relative">
              <h5 className="text-lg font-semibold text-gray-900 mb-3">
                Akun Bank Penarikan
              </h5>
              {/* Saldo ERTE - Sinkronisasi dari Cash Balance */}
              <div className="bg-white/80 rounded-lg px-4 py-2 mb-3">
                <p className="text-xs text-gray-500 mb-0">Saldo ERTE</p>
                {isCashLoading ? (
                  <div className="h-6 w-28 bg-gray-200 animate-pulse rounded"></div>
                ) : (
                  <p className="text-lg font-bold text-primary m-0">
                    {formatCurrency(totalBalance)}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-14 h-14 aspect-square p-1.5 bg-white rounded-lg flex-shrink-0">
                  <div className="relative w-full h-full">
                    <Image
                      src="/img/logo-bca.png"
                      alt={bankAccount.bank}
                      fill
                      className="object-contain"
                    />
                  </div>
                </div>
                <div>
                  <h6 className="font-semibold text-gray-900 mb-0 text-base">
                    {bankAccount.name}
                  </h6>
                  <small className="text-gray-500 text-sm">
                    {bankAccount.bank} - {bankAccount.number}
                  </small>
                </div>
              </div>
              <Link href="/withdrawals" className="btn-arrow">
                Tarik Dana
              </Link>
            </div>
          </div>

          {/* Lapor RT Card */}
          <div className="rounded-lg shadow border-0 bg-gray-100 overflow-hidden h-full">
            <div className="p-6 h-full flex flex-col">
              <h5 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                Lapor RT!
                <span className="bg-red-500 text-white text-xs font-bold rounded-full px-2 py-0.5">
                  {tickets.length}
                </span>
              </h5>

              {/* Swiper-like Carousel */}
              <div className="flex-1 flex flex-col">
                <div className="overflow-hidden flex-1">
                  <div
                    className="flex transition-transform duration-500 ease-in-out h-full"
                    style={{ transform: `translateX(-${activeTicket * 100}%)` }}
                  >
                    {tickets.map((ticket: any, index: number) => (
                      <div
                        key={index}
                        className="min-w-full flex-shrink-0 px-0.5"
                      >
                        <Link
                          href={`/tickets/${ticket.id}`}
                          className="block bg-white rounded-xl shadow p-4 h-full no-underline hover:shadow-md transition-shadow"
                        >
                          <div className="flex items-center gap-2 mb-2">
                            <div className="w-8 h-8 relative rounded-full overflow-hidden flex-shrink-0 aspect-square">
                              <Image
                                src={ticket.avatar || "/img/img-avatar.png"}
                                alt={ticket.author}
                                fill
                                className="object-cover"
                              />
                            </div>
                            <small className="text-gray-900 font-medium">
                              {ticket.author}
                            </small>
                          </div>

                          <p className="text-gray-600 text-sm mb-2 line-clamp-2">
                            {ticket.message}
                          </p>

                          <div className="flex items-center justify-between">
                            <small className="text-gray-500 text-xs">
                              {ticket.date}
                            </small>
                            <span
                              className={`px-2 py-0.5 text-xs font-medium rounded-full ${
                                ticket.status === "Open"
                                  ? "bg-primary text-white"
                                  : "bg-gray-400 text-white"
                              }`}
                            >
                              {ticket.status}
                            </span>
                          </div>
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Pagination Dots */}
                <div className="flex justify-center gap-2 mt-4">
                  {tickets.map((_: any, index: number) => (
                    <button
                      key={index}
                      onClick={() => setActiveTicket(index)}
                      className={`w-2 h-2 rounded-full transition-colors duration-300 ${
                        activeTicket === index ? "bg-primary" : "bg-gray-300"
                      }`}
                      aria-label={`Go to slide ${index + 1}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Row 4: Ruang Tinggal (Map + Content) + Berita */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Ruang Tinggal - Combined Card with Map */}
          <Card className="lg:col-span-2 overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-3">
              {/* Map - Left Side */}
              <div className="lg:col-span-1">
                <iframe
                  src="https://maps.google.com/maps?width=100%25&amp;height=600&amp;hl=en&amp;q=1%20Grafton%20Street,%20Dublin,%20Ireland+(My%20Business%20Name)&amp;t=&amp;z=14&amp;ie=UTF8&amp;iwloc=B&amp;output=embed"
                  width="100%"
                  height="200"
                  style={{ border: 0 }}
                  scrolling="no"
                  loading="lazy"
                />
              </div>
              {/* Content - Right Side */}
              <div className="lg:col-span-2 p-6 h-full flex flex-col justify-between items-start">
                <h5 className="text-lg font-semibold text-gray-900">
                  Ruang Tinggal
                </h5>
                <div className="mb-3">
                  <h2 className="text-xl font-bold text-primary line-clamp-1">
                    {rtSettings.name}
                  </h2>
                  <small className="text-gray-500 line-clamp-1">
                    {rtSettings.address}
                  </small>
                </div>
                <Link href="/settings" className="btn-arrow">
                  Alamat Lengkap
                </Link>
              </div>
            </div>
          </Card>

          {/* Berita & Kegiatan Populer */}
          <Card>
            <CardHeader>
              <CardTitle>Berita & Kegiatan Populer</CardTitle>
            </CardHeader>
            <CardContent>
              {news.slice(0, 1).map((item: any, index: number) => (
                <div key={index} className="flex gap-3">
                  <div className="w-12 h-12 relative flex-shrink-0 rounded-lg overflow-hidden">
                    <Image
                      src={item.image || "/img/default-featured-image.png.jpg"}
                      alt={item.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <p className="text-sm text-gray-600 line-clamp-3">
                    {item.title}
                  </p>
                </div>
              ))}
              <Link
                href="/news"
                className="mt-4 flex items-center gap-1 text-sm text-primary hover:underline"
              >
                Baca Selengkapnya <ChevronRight className="w-4 h-4" />
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
