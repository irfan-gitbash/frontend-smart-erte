"use client";

import { useState } from "react";
import { DashboardLayout } from "@/components/layout";
import { Card } from "@/components/ui";
import Swal from "sweetalert2";
import { useCashBalanceSummary } from "@/hooks/useCashBalance";
import { formatCurrency } from "@/lib/utils";

export default function WithdrawalsPage() {
  const [amount, setAmount] = useState("");
  const [bank, setBank] = useState("1"); // Default selected value

  // Sinkronisasi Saldo ERTE dari halaman Saldo Kas
  const { data: summaryData, isLoading: isSaldoLoading } =
    useCashBalanceSummary();
  const totalBalance = summaryData?.total_balance ?? 0;

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Remove non-digit characters
    const value = e.target.value.replace(/[^\d]/g, "");
    // Format with thousands separator
    const formattedValue = value.replace(/(\d)(?=(\d{3})+(?!\d))/g, "$1.");
    setAmount(formattedValue);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    Swal.fire({
      title: "Konfirmasi Penarikan",
      text: "Masukkan PIN untuk mengkonfirmasi penarikan",
      icon: "warning",
      html: `
        <div class="text-center">
          <p class="mb-1">Tarik Dana <strong>Rp${amount || "0"}</strong></p>
          <p class="text-sm text-gray-500">Elisa Subandono BCA - 011191029800</p>
        </div>
      `,
      showCancelButton: true,
      confirmButtonColor: "#1f8a70",
      confirmButtonText: "Konfirmasi",
      input: "text", // Changed from 'number' to 'text' to allow PIN masking if needed, but 'password' is better for PIN
      inputAttributes: {
        maxlength: "6",
        autocapitalize: "off",
        autocorrect: "off",
        type: "password", // Make it look like a PIN
        placeholder: "Masukkan PIN",
        class: "swal2-input text-center mx-auto w-3/4",
      },
      preConfirm: (value) => {
        if (!value) {
          Swal.showValidationMessage("Harap masukkan PIN");
        }
        return value;
      },
    }).then((result) => {
      if (result.isConfirmed) {
        if (result.value === "123456") {
          Swal.fire(
            "Transaksi Berhasil",
            "Dana Anda telah berhasil ditarik.",
            "success",
          );
          // Reset form here if needed
          setAmount("");
        } else {
          Swal.fire({
            title: "Gagal",
            text: "PIN yang anda masukkan salah",
            icon: "error",
            confirmButtonColor: "#1f8a70",
          });
        }
      }
    });
  };

  return (
    <DashboardLayout>
      <main className="py-3">
        <div className="flex justify-between flex-col lg:flex-row mb-4 gap-3">
          <h3 className="text-2xl font-bold text-gray-800 m-0">Tarik Dana</h3>
        </div>
        <div className="w-full">
          <Card className="shadow border-0">
            <div className="p-6">
              {/* Saldo Section - Sinkronisasi dengan Saldo Kas */}
              <div className="bg-gray-50 border-b border-gray-100 rounded-lg p-6 mb-6 flex justify-center items-center relative overflow-hidden">
                {/* Background decorative element could go here */}
                <div className="text-center">
                  <p className="mb-2 text-gray-600 font-medium z-10 relative">
                    Saldo ERTE
                  </p>
                  {isSaldoLoading ? (
                    <div className="h-9 w-48 bg-gray-200 animate-pulse rounded mx-auto"></div>
                  ) : (
                    <h2 className="m-0 text-3xl font-bold text-primary z-10 relative">
                      {formatCurrency(totalBalance)}
                    </h2>
                  )}
                </div>
              </div>

              {/* Form Section */}
              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label
                    htmlFor="bank-name"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Nama Bank
                  </label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white"
                    id="bank-name"
                    aria-label="Nama Bank"
                    value={bank}
                    onChange={(e) => setBank(e.target.value)}
                  >
                    <option value="" disabled>
                      Pilih Bank
                    </option>
                    <option value="1">
                      Elisa Subandono BCA - 011191029800
                    </option>
                  </select>
                </div>
                <div className="mb-6">
                  <label
                    htmlFor="amount"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Jumlah Penarikan
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium">
                      Rp
                    </span>
                    <input
                      type="text"
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                      id="amount"
                      placeholder="Jumlah Penarikan"
                      inputMode="decimal"
                      value={amount}
                      onChange={handleAmountChange}
                    />
                  </div>
                </div>
                <div className="mb-3">
                  <button
                    type="submit"
                    className="px-6 py-2 bg-primary hover:bg-primary/90 text-white font-medium rounded-lg transition-colors duration-200"
                  >
                    Tarik Dana
                  </button>
                </div>
              </form>
            </div>
          </Card>
        </div>
      </main>
    </DashboardLayout>
  );
}
