"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { DashboardLayout } from "@/components/layout";
import {
  Card,
  CardContent,
  Button,
  Modal,
  ConfirmDialog,
  LoadingState,
} from "@/components/ui";
import {
  Plus,
  MoreHorizontal,
  Edit,
  Trash2,
  Eye,
  Link as LinkIcon,
  Unlink,
  MapPin,
  QrCode,
  ChevronLeft,
  ChevronRight,
  Download,
} from "lucide-react";
import toast from "react-hot-toast";
import {
  useAdministrators,
  useCreateAdministrator,
  useUpdateAdministrator,
  useDeleteAdministrator,
  useGenerateAdminQrCode,
  useAddress,
  useUpdateAddress,
  useBankAccounts,
  useCreateBankAccount,
  useUpdateBankAccount,
  useDeleteBankAccount,
  useNotificationSettings,
  useUpdateNotificationSettings,
  useActivityLogs,
} from "@/hooks/useSettings";
import { USER_ROLE_LABELS, formatDateTime } from "@/lib/utils";
import type {
  Administrator,
  AddressSettings,
  SettingsBankAccount,
  NotificationSettings,
  ActivityLog,
} from "@/types";

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<
    "administrator" | "address" | "bank" | "notification" | "log"
  >("administrator");
  const [openDropdown, setOpenDropdown] = useState<number | null>(null);
  const [dropdownPos, setDropdownPos] = useState<{
    top: number;
    left: number;
  } | null>(null);
  const dropdownBtnRef = useRef<HTMLButtonElement | null>(null);

  // Close dropdown on scroll
  useEffect(() => {
    if (openDropdown === null) return;
    const handleScroll = () => setOpenDropdown(null);
    window.addEventListener("scroll", handleScroll, true);
    return () => window.removeEventListener("scroll", handleScroll, true);
  }, [openDropdown]);

  const toggleDropdown = useCallback((id: number, btnEl: HTMLButtonElement) => {
    setOpenDropdown((prev) => {
      if (prev === id) return null;
      const rect = btnEl.getBoundingClientRect();
      setDropdownPos({ top: rect.bottom + 4, left: rect.right });
      return id;
    });
  }, []);

  // Admin modals
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [showAdminDetailModal, setShowAdminDetailModal] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState<Administrator | null>(null);
  const [viewingAdmin, setViewingAdmin] = useState<Administrator | null>(null);
  const [showDeleteAdminDialog, setShowDeleteAdminDialog] = useState(false);
  const [deletingAdminId, setDeletingAdminId] = useState<number | null>(null);
  const [showQrModal, setShowQrModal] = useState(false);
  const [qrData, setQrData] = useState<any>(null);

  // Bank modals
  const [showBankModal, setShowBankModal] = useState(false);
  const [editingBank, setEditingBank] = useState<SettingsBankAccount | null>(
    null,
  );
  const [showBankDetailModal, setShowBankDetailModal] = useState(false);
  const [viewingBank, setViewingBank] = useState<SettingsBankAccount | null>(
    null,
  );
  const [showDeleteBankDialog, setShowDeleteBankDialog] = useState(false);
  const [deletingBankId, setDeletingBankId] = useState<number | null>(null);

  // Log pagination
  const [logPage, setLogPage] = useState(1);

  // Admin form
  const [adminForm, setAdminForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    role: "admin" as string,
  });

  // Bank form
  const [bankForm, setBankForm] = useState({
    bank_name: "",
    account_number: "",
    account_name: "",
    is_primary: false,
  });

  // ========= DATA HOOKS =========
  const { data: admins, isLoading: adminsLoading } = useAdministrators();
  const createAdmin = useCreateAdministrator();
  const updateAdmin = useUpdateAdministrator();
  const deleteAdmin = useDeleteAdministrator();
  const generateQr = useGenerateAdminQrCode();

  const { data: address, isLoading: addressLoading } = useAddress();
  const updateAddress = useUpdateAddress();

  const { data: banks, isLoading: banksLoading } = useBankAccounts();
  const createBank = useCreateBankAccount();
  const updateBank = useUpdateBankAccount();
  const deleteBank = useDeleteBankAccount();

  const { data: notifSettings, isLoading: notifLoading } =
    useNotificationSettings();
  const updateNotif = useUpdateNotificationSettings();

  const { data: logsData, isLoading: logsLoading } = useActivityLogs(logPage);

  // Address form state
  const [addressForm, setAddressForm] = useState<AddressSettings>({
    nama_ruang_tinggal: "",
    alamat: "",
    provinsi: "",
    kabupaten_kota: "",
    kecamatan: "",
    desa_kelurahan: "",
    kode_pos: "",
    pin_location: "",
  });

  // Notification form state
  const [notifForm, setNotifForm] = useState({
    transaction: true,
    user_activity: false,
    chat: true,
    system_update: false,
  });

  // Sync address data
  useEffect(() => {
    if (address) {
      setAddressForm({
        nama_ruang_tinggal: address.nama_ruang_tinggal || "",
        alamat: address.alamat || "",
        provinsi: address.provinsi || "",
        kabupaten_kota: address.kabupaten_kota || "",
        kecamatan: address.kecamatan || "",
        desa_kelurahan: address.desa_kelurahan || "",
        kode_pos: address.kode_pos || "",
        pin_location: address.pin_location || "",
      });
    }
  }, [address]);

  // Sync notification data
  useEffect(() => {
    if (notifSettings) {
      setNotifForm({
        transaction: notifSettings.transaction,
        user_activity: notifSettings.user_activity,
        chat: notifSettings.chat,
        system_update: notifSettings.system_update,
      });
    }
  }, [notifSettings]);

  // ========= ADMIN HANDLERS =========
  const handleOpenAdminCreate = () => {
    setEditingAdmin(null);
    setAdminForm({
      name: "",
      email: "",
      password: "",
      phone: "",
      role: "admin",
    });
    setShowAdminModal(true);
  };

  const handleOpenAdminEdit = (admin: Administrator) => {
    setEditingAdmin(admin);
    setAdminForm({
      name: admin.name,
      email: admin.email,
      password: "",
      phone: admin.phone || "",
      role: admin.role,
    });
    setShowAdminModal(true);
    setOpenDropdown(null);
  };

  const handleAdminSubmit = () => {
    if (editingAdmin) {
      const data: any = { ...adminForm };
      if (!data.password) delete data.password;
      updateAdmin.mutate(
        { id: editingAdmin.id, data },
        { onSuccess: () => setShowAdminModal(false) },
      );
    } else {
      createAdmin.mutate(adminForm, {
        onSuccess: (data: any) => {
          setShowAdminModal(false);
          // Auto-show QR Code modal with the generated qr_login data
          const responseData = data.data;
          if (responseData?.qr_login) {
            setQrData({
              token: responseData.qr_login.token,
              expires_at: responseData.qr_login.expires_at,
              qr_image: responseData.qr_login.qr_image,
              admin: responseData.admin,
            });
            setShowQrModal(true);
          }
        },
      });
    }
  };

  const handleAdminDetail = (admin: Administrator) => {
    setViewingAdmin(admin);
    setShowAdminDetailModal(true);
    setOpenDropdown(null);
  };

  const handleDeleteAdmin = (id: number) => {
    setDeletingAdminId(id);
    setShowDeleteAdminDialog(true);
    setOpenDropdown(null);
  };

  const confirmDeleteAdmin = () => {
    if (deletingAdminId) {
      deleteAdmin.mutate(deletingAdminId, {
        onSuccess: () => {
          setShowDeleteAdminDialog(false);
          setDeletingAdminId(null);
        },
      });
    }
  };

  const handleGenerateQr = (admin: Administrator) => {
    generateQr.mutate(admin.id, {
      onSuccess: (data: any) => {
        setQrData(data.data);
        setShowQrModal(true);
      },
    });
    setOpenDropdown(null);
  };

  // ========= BANK HANDLERS =========
  const handleOpenBankCreate = () => {
    setEditingBank(null);
    setBankForm({
      bank_name: "",
      account_number: "",
      account_name: "",
      is_primary: false,
    });
    setShowBankModal(true);
  };

  const handleOpenBankEdit = (bank: SettingsBankAccount) => {
    setEditingBank(bank);
    setBankForm({
      bank_name: bank.bank_name,
      account_number: bank.account_number,
      account_name: bank.account_name,
      is_primary: bank.is_primary,
    });
    setShowBankModal(true);
    setOpenDropdown(null);
  };

  const handleBankSubmit = () => {
    if (editingBank) {
      updateBank.mutate(
        { id: editingBank.id, data: bankForm },
        { onSuccess: () => setShowBankModal(false) },
      );
    } else {
      createBank.mutate(bankForm, {
        onSuccess: () => setShowBankModal(false),
      });
    }
  };

  const handleBankDetail = (bank: SettingsBankAccount) => {
    setViewingBank(bank);
    setShowBankDetailModal(true);
    setOpenDropdown(null);
  };

  const handleDeleteBank = (id: number) => {
    setDeletingBankId(id);
    setShowDeleteBankDialog(true);
    setOpenDropdown(null);
  };

  const confirmDeleteBank = () => {
    if (deletingBankId) {
      deleteBank.mutate(deletingBankId, {
        onSuccess: () => {
          setShowDeleteBankDialog(false);
          setDeletingBankId(null);
        },
      });
    }
  };

  // ========= ADDRESS HANDLER =========
  const handleAddressSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Only send address-specific fields matching the rt_settings SQL columns
    const { id, ...addressData } = addressForm as AddressSettings & {
      id?: number;
    };
    updateAddress.mutate({
      nama_ruang_tinggal: addressData.nama_ruang_tinggal || "",
      alamat: addressData.alamat || "",
      provinsi: addressData.provinsi || "",
      kabupaten_kota: addressData.kabupaten_kota || "",
      kecamatan: addressData.kecamatan || "",
      desa_kelurahan: addressData.desa_kelurahan || "",
      kode_pos: addressData.kode_pos || "",
      pin_location: addressData.pin_location || "",
    });
  };

  // ========= NOTIFICATION HANDLER =========
  const handleNotifSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateNotif.mutate(notifForm);
  };

  const tabs = [
    { id: "administrator", label: "Administrator" },
    { id: "address", label: "Alamat Lengkap" },
    { id: "bank", label: "Akun Bank" },
    { id: "notification", label: "Notifikasi" },
    { id: "log", label: "Log Aktivitas" },
  ];

  const logs = logsData?.data as ActivityLog[] | undefined;
  const logsMeta = logsData?.meta;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row justify-between gap-3 mb-4">
          <h3 className="text-2xl font-bold text-gray-900 m-0">Pengaturan</h3>
        </div>

        {/* Card with Tabs */}
        <Card className="shadow border-0">
          {/* Tab Navigation */}
          <div className="border-b border-gray-200">
            <nav className="flex flex-wrap">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-4 py-3 text-sm font-medium border-b-2 transition whitespace-nowrap ${
                    activeTab === tab.id
                      ? "border-primary text-primary"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Tab Content */}
          <CardContent className="p-4">
            {/* ==================== Administrator Tab ==================== */}
            {activeTab === "administrator" && (
              <div>
                <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3 mb-4">
                  <h4 className="text-xl font-semibold text-gray-900 mb-0">
                    Administrator
                  </h4>
                  <Button
                    leftIcon={<Plus className="h-4 w-4" />}
                    onClick={handleOpenAdminCreate}
                  >
                    Tambah Administrator
                  </Button>
                </div>

                {adminsLoading ? (
                  <LoadingState message="Memuat data administrator..." />
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50 border-y">
                        <tr>
                          <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700">
                            Akun
                          </th>
                          <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700">
                            Nomor Telepon
                          </th>
                          <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700">
                            Email
                          </th>
                          <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700">
                            Sebagai
                          </th>
                          <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700">
                            Terakhir Login
                          </th>
                          <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700">
                            Status
                          </th>
                          <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700">
                            Aksi
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {admins && admins.length > 0 ? (
                          admins.map((admin) => (
                            <tr key={admin.id} className="hover:bg-gray-50">
                              <td className="px-4 py-3 font-medium text-gray-900">
                                {admin.name}
                              </td>
                              <td className="px-4 py-3 text-gray-600">
                                {admin.phone || "-"}
                              </td>
                              <td className="px-4 py-3 text-gray-600">
                                {admin.email}
                              </td>
                              <td className="px-4 py-3 text-gray-600">
                                {USER_ROLE_LABELS[admin.role] || admin.role}
                              </td>
                              <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                                {admin.last_login_at
                                  ? formatDateTime(admin.last_login_at)
                                  : "-"}
                              </td>
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-1">
                                  {admin.last_login_at ? (
                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-primary text-white">
                                      <LinkIcon className="h-3 w-3" />
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-400 text-white">
                                      <Unlink className="h-3 w-3" />
                                    </span>
                                  )}
                                  {admin.status === 1 ? (
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                      Aktif
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                      Suspended
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                <div className="relative">
                                  <button
                                    onClick={(e) =>
                                      toggleDropdown(admin.id, e.currentTarget)
                                    }
                                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors flex items-center"
                                  >
                                    <MoreHorizontal className="h-5 w-5 text-gray-500" />
                                  </button>
                                  {openDropdown === admin.id && dropdownPos && (
                                    <>
                                      <div
                                        className="fixed inset-0 z-10"
                                        onClick={() => setOpenDropdown(null)}
                                      />
                                      <div
                                        className="fixed w-48 bg-white rounded-lg shadow-lg border z-20 py-1"
                                        style={{
                                          top: dropdownPos.top,
                                          left: dropdownPos.left - 192,
                                        }}
                                      >
                                        <button
                                          onClick={() =>
                                            handleAdminDetail(admin)
                                          }
                                          className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
                                        >
                                          <Eye className="h-4 w-4" />
                                          Detail
                                        </button>
                                        <button
                                          onClick={() =>
                                            handleOpenAdminEdit(admin)
                                          }
                                          className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
                                        >
                                          <Edit className="h-4 w-4" />
                                          Edit
                                        </button>
                                        <button
                                          onClick={() =>
                                            handleGenerateQr(admin)
                                          }
                                          className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
                                        >
                                          <QrCode className="h-4 w-4" />
                                          QR Code Login
                                        </button>
                                        {admin.role !== "superadmin" && (
                                          <button
                                            onClick={() =>
                                              handleDeleteAdmin(admin.id)
                                            }
                                            className="flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 w-full text-left"
                                          >
                                            <Trash2 className="h-4 w-4" />
                                            Hapus
                                          </button>
                                        )}
                                      </div>
                                    </>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td
                              colSpan={7}
                              className="px-4 py-8 text-center text-gray-500"
                            >
                              Belum ada data administrator
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* ==================== Address Tab ==================== */}
            {activeTab === "address" && (
              <div>
                <h4 className="text-xl font-semibold text-gray-900 mb-4">
                  Alamat Lengkap
                </h4>
                {addressLoading ? (
                  <LoadingState message="Memuat data alamat..." />
                ) : (
                  <form
                    className="space-y-4 max-w-2xl"
                    onSubmit={handleAddressSubmit}
                  >
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Nama Ruang Tinggal
                      </label>
                      <input
                        type="text"
                        value={addressForm.nama_ruang_tinggal || ""}
                        onChange={(e) =>
                          setAddressForm({
                            ...addressForm,
                            nama_ruang_tinggal: e.target.value,
                          })
                        }
                        placeholder="Nama Ruang Tinggal"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Alamat
                      </label>
                      <input
                        type="text"
                        value={addressForm.alamat || ""}
                        onChange={(e) =>
                          setAddressForm({
                            ...addressForm,
                            alamat: e.target.value,
                          })
                        }
                        placeholder="Alamat"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Provinsi
                      </label>
                      <input
                        type="text"
                        value={addressForm.provinsi || ""}
                        onChange={(e) =>
                          setAddressForm({
                            ...addressForm,
                            provinsi: e.target.value,
                          })
                        }
                        placeholder="Provinsi"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Kabupaten/Kota
                      </label>
                      <input
                        type="text"
                        value={addressForm.kabupaten_kota || ""}
                        onChange={(e) =>
                          setAddressForm({
                            ...addressForm,
                            kabupaten_kota: e.target.value,
                          })
                        }
                        placeholder="Kabupaten/Kota"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Kecamatan
                      </label>
                      <input
                        type="text"
                        value={addressForm.kecamatan || ""}
                        onChange={(e) =>
                          setAddressForm({
                            ...addressForm,
                            kecamatan: e.target.value,
                          })
                        }
                        placeholder="Kecamatan"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Desa/Kelurahan
                      </label>
                      <input
                        type="text"
                        value={addressForm.desa_kelurahan || ""}
                        onChange={(e) =>
                          setAddressForm({
                            ...addressForm,
                            desa_kelurahan: e.target.value,
                          })
                        }
                        placeholder="Desa/Kelurahan"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Kode Pos
                      </label>
                      <input
                        type="text"
                        value={addressForm.kode_pos || ""}
                        onChange={(e) =>
                          setAddressForm({
                            ...addressForm,
                            kode_pos: e.target.value,
                          })
                        }
                        placeholder="Kode Pos"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Lokasi Pin Google Maps
                      </label>
                      <div className="relative">
                        <div className="absolute left-3 top-1/2 -translate-y-1/2">
                          <MapPin className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                          type="text"
                          value={addressForm.pin_location || ""}
                          onChange={(e) =>
                            setAddressForm({
                              ...addressForm,
                              pin_location: e.target.value,
                            })
                          }
                          placeholder="Contoh: -6.2088, 106.8456"
                          className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                        />
                      </div>
                    </div>
                    <div>
                      <Button type="submit" disabled={updateAddress.isPending}>
                        {updateAddress.isPending ? "Menyimpan..." : "Simpan"}
                      </Button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* ==================== Bank Tab ==================== */}
            {activeTab === "bank" && (
              <div>
                <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3 mb-4">
                  <h4 className="text-xl font-semibold text-gray-900 mb-0">
                    Akun Bank
                  </h4>
                  <Button
                    leftIcon={<Plus className="h-4 w-4" />}
                    onClick={handleOpenBankCreate}
                  >
                    Tambah Akun Bank
                  </Button>
                </div>

                {banksLoading ? (
                  <LoadingState message="Memuat data akun bank..." />
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50 border-y">
                        <tr>
                          <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700">
                            Bank
                          </th>
                          <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700">
                            Nomor Rekening
                          </th>
                          <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700">
                            Nama Rekening
                          </th>
                          <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700">
                            Status
                          </th>
                          <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700">
                            Aksi
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {banks && banks.length > 0 ? (
                          banks.map((bank) => (
                            <tr key={bank.id} className="hover:bg-gray-50">
                              <td className="px-4 py-3">
                                <span className="font-medium text-gray-900">
                                  {bank.bank_name}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-gray-600">
                                {bank.account_number}
                              </td>
                              <td className="px-4 py-3 text-gray-600">
                                {bank.account_name}
                              </td>
                              <td className="px-4 py-3">
                                {bank.is_primary ? (
                                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                    Utama
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                                    Non Utama
                                  </span>
                                )}
                              </td>
                              <td className="px-4 py-3">
                                <div className="relative">
                                  <button
                                    onClick={(e) =>
                                      toggleDropdown(
                                        bank.id + 1000,
                                        e.currentTarget,
                                      )
                                    }
                                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors flex items-center"
                                  >
                                    <MoreHorizontal className="h-5 w-5 text-gray-500" />
                                  </button>
                                  {openDropdown === bank.id + 1000 &&
                                    dropdownPos && (
                                      <>
                                        <div
                                          className="fixed inset-0 z-10"
                                          onClick={() => setOpenDropdown(null)}
                                        />
                                        <div
                                          className="fixed w-40 bg-white rounded-lg shadow-lg border z-20 py-1"
                                          style={{
                                            top: dropdownPos.top,
                                            left: dropdownPos.left - 160,
                                          }}
                                        >
                                          <button
                                            onClick={() =>
                                              handleBankDetail(bank)
                                            }
                                            className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
                                          >
                                            <Eye className="h-4 w-4" />
                                            Detail
                                          </button>
                                          <button
                                            onClick={() =>
                                              handleOpenBankEdit(bank)
                                            }
                                            className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
                                          >
                                            <Edit className="h-4 w-4" />
                                            Edit
                                          </button>
                                          <button
                                            onClick={() =>
                                              handleDeleteBank(bank.id)
                                            }
                                            className="flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 w-full text-left"
                                          >
                                            <Trash2 className="h-4 w-4" />
                                            Hapus
                                          </button>
                                        </div>
                                      </>
                                    )}
                                </div>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td
                              colSpan={5}
                              className="px-4 py-8 text-center text-gray-500"
                            >
                              Belum ada data akun bank
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* ==================== Notification Tab ==================== */}
            {activeTab === "notification" && (
              <div>
                <h4 className="text-xl font-semibold text-gray-900 mb-4">
                  Notifikasi
                </h4>
                {notifLoading ? (
                  <LoadingState message="Memuat pengaturan notifikasi..." />
                ) : (
                  <form
                    className="space-y-4 max-w-2xl"
                    onSubmit={handleNotifSubmit}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        id="notif_transaction"
                        checked={notifForm.transaction}
                        onChange={(e) =>
                          setNotifForm({
                            ...notifForm,
                            transaction: e.target.checked,
                          })
                        }
                        className="mt-1 h-4 w-4 text-primary border-gray-300 rounded focus:ring-primary"
                      />
                      <div>
                        <label
                          htmlFor="notif_transaction"
                          className="font-medium text-gray-900"
                        >
                          Transaksi Keuangan
                        </label>
                        <p className="text-sm text-gray-500">
                          Beritahukan saya jika ada transaksi masuk & keluar
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        id="notif_user_activity"
                        checked={notifForm.user_activity}
                        onChange={(e) =>
                          setNotifForm({
                            ...notifForm,
                            user_activity: e.target.checked,
                          })
                        }
                        className="mt-1 h-4 w-4 text-primary border-gray-300 rounded focus:ring-primary"
                      />
                      <div>
                        <label
                          htmlFor="notif_user_activity"
                          className="font-medium text-gray-900"
                        >
                          Aktivitas Pengguna
                        </label>
                        <p className="text-sm text-gray-500">
                          Beritahukan saya jika ada aktivitas perubahan oleh
                          pengguna
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        id="notif_chat"
                        checked={notifForm.chat}
                        onChange={(e) =>
                          setNotifForm({
                            ...notifForm,
                            chat: e.target.checked,
                          })
                        }
                        className="mt-1 h-4 w-4 text-primary border-gray-300 rounded focus:ring-primary"
                      />
                      <div>
                        <label
                          htmlFor="notif_chat"
                          className="font-medium text-gray-900"
                        >
                          Chat
                        </label>
                        <p className="text-sm text-gray-500">
                          Beritahukan saya jika ada chat baru
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        id="notif_system_update"
                        checked={notifForm.system_update}
                        onChange={(e) =>
                          setNotifForm({
                            ...notifForm,
                            system_update: e.target.checked,
                          })
                        }
                        className="mt-1 h-4 w-4 text-primary border-gray-300 rounded focus:ring-primary"
                      />
                      <div>
                        <label
                          htmlFor="notif_system_update"
                          className="font-medium text-gray-900"
                        >
                          Update Sistem
                        </label>
                        <p className="text-sm text-gray-500">
                          Beritahukan saya jika ada update sistem
                        </p>
                      </div>
                    </div>
                    <div className="pt-2">
                      <Button type="submit" disabled={updateNotif.isPending}>
                        {updateNotif.isPending ? "Menyimpan..." : "Simpan"}
                      </Button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* ==================== Log Activity Tab ==================== */}
            {activeTab === "log" && (
              <div>
                <h4 className="text-xl font-semibold text-gray-900 mb-4">
                  Log Aktivitas
                </h4>
                {logsLoading ? (
                  <LoadingState message="Memuat log aktivitas..." />
                ) : (
                  <>
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-gray-50 border-y">
                          <tr>
                            <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700">
                              Tanggal
                            </th>
                            <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700">
                              Deskripsi
                            </th>
                            <th className="text-left px-4 py-3 text-sm font-semibold text-gray-700">
                              User
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {logs && logs.length > 0 ? (
                            logs.map((log) => (
                              <tr key={log.id} className="hover:bg-gray-50">
                                <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                                  {formatDateTime(log.created_at)}
                                </td>
                                <td className="px-4 py-3 text-gray-900">
                                  {log.description}
                                </td>
                                <td className="px-4 py-3 text-gray-600">
                                  {log.user_name || "-"}
                                </td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td
                                colSpan={3}
                                className="px-4 py-8 text-center text-gray-500"
                              >
                                Belum ada log aktivitas
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>

                    {/* Pagination */}
                    {logsMeta && logsMeta.last_page > 1 && (
                      <div className="flex items-center justify-between mt-4 px-4">
                        <p className="text-sm text-gray-600">
                          Halaman {logsMeta.current_page} dari{" "}
                          {logsMeta.last_page} ({logsMeta.total} data)
                        </p>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() =>
                              setLogPage((p) => Math.max(1, p - 1))
                            }
                            disabled={logsMeta.current_page === 1}
                            className="p-2 rounded-lg border border-gray-300 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <ChevronLeft className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() =>
                              setLogPage((p) =>
                                Math.min(logsMeta.last_page, p + 1),
                              )
                            }
                            disabled={
                              logsMeta.current_page === logsMeta.last_page
                            }
                            className="p-2 rounded-lg border border-gray-300 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <ChevronRight className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* ==================== MODALS ==================== */}

        {/* Add/Edit Administrator Modal */}
        <Modal
          isOpen={showAdminModal}
          onClose={() => setShowAdminModal(false)}
          title={editingAdmin ? "Edit Administrator" : "Tambah Administrator"}
          size="md"
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nama Lengkap
              </label>
              <input
                type="text"
                value={adminForm.name}
                onChange={(e) =>
                  setAdminForm({ ...adminForm, name: e.target.value })
                }
                placeholder="Nama lengkap"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                value={adminForm.email}
                onChange={(e) =>
                  setAdminForm({ ...adminForm, email: e.target.value })
                }
                placeholder="email@example.com"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {editingAdmin
                  ? "Password (kosongkan jika tidak diubah)"
                  : "Password"}
              </label>
              <input
                type="password"
                value={adminForm.password}
                onChange={(e) =>
                  setAdminForm({ ...adminForm, password: e.target.value })
                }
                placeholder="Minimal 6 karakter"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nomor Telepon
              </label>
              <input
                type="text"
                value={adminForm.phone}
                onChange={(e) =>
                  setAdminForm({ ...adminForm, phone: e.target.value })
                }
                placeholder="081234567890"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Sebagai (Role)
              </label>
              <select
                value={adminForm.role}
                onChange={(e) =>
                  setAdminForm({ ...adminForm, role: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-white"
              >
                <option value="admin">Admin</option>
                <option value="ketua_rt">Ketua RT</option>
                <option value="sekretaris">Sekretaris</option>
                <option value="bendahara">Bendahara</option>
              </select>
            </div>
            <div className="flex gap-3 pt-4">
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => setShowAdminModal(false)}
              >
                Batal
              </Button>
              <Button
                className="flex-1"
                onClick={handleAdminSubmit}
                disabled={createAdmin.isPending || updateAdmin.isPending}
              >
                {createAdmin.isPending || updateAdmin.isPending
                  ? "Menyimpan..."
                  : "Simpan"}
              </Button>
            </div>
          </div>
        </Modal>

        {/* Administrator Detail Modal */}
        <Modal
          isOpen={showAdminDetailModal}
          onClose={() => setShowAdminDetailModal(false)}
          title="Detail Administrator"
          size="md"
        >
          {viewingAdmin && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-sm text-gray-500">Nama</p>
                  <p className="font-medium">{viewingAdmin.name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  <p className="font-medium">{viewingAdmin.email}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Nomor Telepon</p>
                  <p className="font-medium">{viewingAdmin.phone || "-"}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Sebagai</p>
                  <p className="font-medium">
                    {USER_ROLE_LABELS[viewingAdmin.role] || viewingAdmin.role}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Terakhir Login</p>
                  <p className="font-medium">
                    {viewingAdmin.last_login_at
                      ? formatDateTime(viewingAdmin.last_login_at)
                      : "-"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Status</p>
                  <p className="font-medium">
                    {viewingAdmin.status === 1 ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        Aktif
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                        Suspended
                      </span>
                    )}
                  </p>
                </div>
              </div>
              <div className="pt-4 flex justify-end">
                <Button
                  variant="secondary"
                  onClick={() => setShowAdminDetailModal(false)}
                >
                  Tutup
                </Button>
              </div>
            </div>
          )}
        </Modal>

        {/* QR Code Modal */}
        <Modal
          isOpen={showQrModal}
          onClose={() => setShowQrModal(false)}
          title="QR Code Login"
          size="md"
        >
          {qrData && (
            <div className="text-center space-y-4">
              <div className="bg-gray-100 rounded-lg p-6 inline-block mx-auto">
                {qrData.qr_image ? (
                  <img
                    src={qrData.qr_image}
                    alt="QR Code Login"
                    className="w-48 h-48 rounded-lg"
                  />
                ) : (
                  <div className="w-48 h-48 bg-white rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300">
                    <div className="text-center">
                      <QrCode className="h-16 w-16 text-gray-400 mx-auto mb-2" />
                      <p className="text-xs text-gray-500 break-all px-2">
                        {qrData.token?.substring(0, 20)}...
                      </p>
                    </div>
                  </div>
                )}
              </div>
              <div>
                <p className="text-sm text-gray-600">
                  QR Code untuk:{" "}
                  <span className="font-medium">{qrData.admin?.name}</span>
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  Berlaku hingga:{" "}
                  {qrData.expires_at ? formatDateTime(qrData.expires_at) : "-"}
                </p>
              </div>
              <div className="flex gap-3 justify-center">
                {qrData.qr_image && (
                  <Button
                    variant="primary"
                    onClick={() => {
                      const link = document.createElement("a");
                      link.href = qrData.qr_image;
                      link.download = `qr-login-${qrData.admin?.name?.replace(/\s+/g, "-")?.toLowerCase() || "admin"}.png`;
                      document.body.appendChild(link);
                      link.click();
                      document.body.removeChild(link);
                      toast.success("QR Code berhasil diunduh");
                    }}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Unduh QR Code
                  </Button>
                )}
                <Button
                  variant="secondary"
                  onClick={() => setShowQrModal(false)}
                >
                  Tutup
                </Button>
              </div>
            </div>
          )}
        </Modal>

        {/* Add/Edit Bank Modal */}
        <Modal
          isOpen={showBankModal}
          onClose={() => setShowBankModal(false)}
          title={editingBank ? "Edit Akun Bank" : "Tambah Akun Bank"}
          size="md"
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Bank
              </label>
              <select
                value={bankForm.bank_name}
                onChange={(e) =>
                  setBankForm({ ...bankForm, bank_name: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-white"
              >
                <option value="">Pilih Bank</option>
                <option value="Bank Mandiri">Bank Mandiri</option>
                <option value="Bank BNI">Bank BNI</option>
                <option value="Bank BCA">Bank BCA</option>
                <option value="Bank BRI">Bank BRI</option>
                <option value="Bank BSI">Bank BSI</option>
                <option value="Bank CIMB Niaga">Bank CIMB Niaga</option>
                <option value="Bank Danamon">Bank Danamon</option>
                <option value="Bank Permata">Bank Permata</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nomor Rekening
              </label>
              <input
                type="text"
                value={bankForm.account_number}
                onChange={(e) =>
                  setBankForm({
                    ...bankForm,
                    account_number: e.target.value,
                  })
                }
                placeholder="Contoh: 1234567890"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
              <p className="text-xs text-gray-500 mt-1">Contoh: 1234567890</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nama Rekening
              </label>
              <input
                type="text"
                value={bankForm.account_name}
                onChange={(e) =>
                  setBankForm({
                    ...bankForm,
                    account_name: e.target.value,
                  })
                }
                placeholder="Contoh: PT. Smart Creative Technology"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
              <p className="text-xs text-gray-500 mt-1">
                Contoh: PT. Smart Creative Technology
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                value={bankForm.is_primary ? "primary" : "non-primary"}
                onChange={(e) =>
                  setBankForm({
                    ...bankForm,
                    is_primary: e.target.value === "primary",
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-white"
              >
                <option value="primary">Utama</option>
                <option value="non-primary">Non Utama</option>
              </select>
            </div>
            <div className="flex gap-3 pt-4">
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => setShowBankModal(false)}
              >
                Batal
              </Button>
              <Button
                className="flex-1"
                onClick={handleBankSubmit}
                disabled={createBank.isPending || updateBank.isPending}
              >
                {createBank.isPending || updateBank.isPending
                  ? "Menyimpan..."
                  : "Simpan"}
              </Button>
            </div>
          </div>
        </Modal>

        {/* Bank Detail Modal */}
        <Modal
          isOpen={showBankDetailModal}
          onClose={() => setShowBankDetailModal(false)}
          title="Detail Akun Bank"
          size="md"
        >
          {viewingBank && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-sm text-gray-500">Bank</p>
                  <p className="font-medium">{viewingBank.bank_name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Nomor Rekening</p>
                  <p className="font-medium">{viewingBank.account_number}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Nama Rekening</p>
                  <p className="font-medium">{viewingBank.account_name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Status</p>
                  <p className="font-medium">
                    {viewingBank.is_primary ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        Utama
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                        Non Utama
                      </span>
                    )}
                  </p>
                </div>
              </div>
              <div className="pt-4 flex justify-end">
                <Button
                  variant="secondary"
                  onClick={() => setShowBankDetailModal(false)}
                >
                  Tutup
                </Button>
              </div>
            </div>
          )}
        </Modal>

        {/* Delete Admin Confirmation */}
        <ConfirmDialog
          isOpen={showDeleteAdminDialog}
          onClose={() => setShowDeleteAdminDialog(false)}
          onConfirm={confirmDeleteAdmin}
          title="Hapus Administrator"
          description="Apakah Anda yakin ingin menghapus administrator ini? Tindakan ini tidak dapat dibatalkan."
          confirmText="Hapus"
          cancelText="Batal"
          variant="danger"
        />

        {/* Delete Bank Confirmation */}
        <ConfirmDialog
          isOpen={showDeleteBankDialog}
          onClose={() => setShowDeleteBankDialog(false)}
          onConfirm={confirmDeleteBank}
          title="Hapus Akun Bank"
          description="Apakah Anda yakin ingin menghapus akun bank ini? Tindakan ini tidak dapat dibatalkan."
          confirmText="Hapus"
          cancelText="Batal"
          variant="danger"
        />
      </div>
    </DashboardLayout>
  );
}
