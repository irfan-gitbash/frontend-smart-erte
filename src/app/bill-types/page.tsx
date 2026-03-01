"use client";

import { DashboardLayout } from "@/components/layout";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Button,
  Input,
  Modal,
  Badge,
  ConfirmDialog,
} from "@/components/ui";
import {
  useBillTypes,
  useCreateBillType,
  useUpdateBillType,
  useDeleteBillType,
} from "@/hooks/useBillTypes";
import { Plus, Edit2, Trash2, Receipt } from "lucide-react";
import { useState } from "react";
import { formatCurrency } from "@/lib/utils";
import type { BillType } from "@/types";

export default function BillTypesPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedType, setSelectedType] = useState<BillType | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    amount: "",
    is_recurring: true,
    recurring_period: "monthly",
  });

  const { data: billTypes, isLoading } = useBillTypes();
  const createMutation = useCreateBillType();
  const updateMutation = useUpdateBillType();
  const deleteMutation = useDeleteBillType();

  const handleOpenModal = (type?: BillType) => {
    if (type) {
      setSelectedType(type);
      setFormData({
        name: type.name,
        description: type.description || "",
        amount: String(type.amount),
        is_recurring: type.is_recurring,
        recurring_period: type.recurring_period || "monthly",
      });
    } else {
      setSelectedType(null);
      setFormData({
        name: "",
        description: "",
        amount: "",
        is_recurring: true,
        recurring_period: "monthly",
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      ...formData,
      amount: Number(formData.amount),
    };

    if (selectedType) {
      updateMutation.mutate(
        { id: selectedType.id, data },
        { onSuccess: () => setIsModalOpen(false) },
      );
    } else {
      createMutation.mutate(data, { onSuccess: () => setIsModalOpen(false) });
    }
  };

  const handleDelete = () => {
    if (deleteId) {
      deleteMutation.mutate(deleteId, { onSuccess: () => setDeleteId(null) });
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Jenis Iuran</h1>
            <p className="text-gray-500">Kelola jenis-jenis iuran RT</p>
          </div>
          <Button
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => handleOpenModal()}
          >
            Tambah Jenis Iuran
          </Button>
        </div>

        {/* Bill Types Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {isLoading ? (
            [...Array(6)].map((_, i) => (
              <Card key={i}>
                <CardContent className="py-6">
                  <div className="animate-pulse space-y-3">
                    <div className="h-5 bg-gray-200 rounded w-1/2" />
                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                    <div className="h-6 bg-gray-200 rounded w-1/3" />
                  </div>
                </CardContent>
              </Card>
            ))
          ) : billTypes && billTypes.length > 0 ? (
            billTypes.map((type) => (
              <Card key={type.id}>
                <CardContent className="py-6">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-primary/10 rounded-lg">
                        <Receipt className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">
                          {type.name}
                        </h3>
                        {type.description && (
                          <p className="text-sm text-gray-500">
                            {type.description}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleOpenModal(type)}
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDeleteId(type.id)}
                      >
                        <Trash2 className="h-4 w-4 text-danger" />
                      </Button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between mt-4">
                    <p className="text-xl font-bold text-primary">
                      {formatCurrency(type.amount)}
                    </p>
                    <Badge
                      variant={type.is_recurring ? "primary" : "secondary"}
                    >
                      {type.is_recurring
                        ? type.recurring_period === "monthly"
                          ? "Bulanan"
                          : type.recurring_period === "yearly"
                            ? "Tahunan"
                            : "Berulang"
                        : "Sekali"}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card className="col-span-full">
              <CardContent className="py-12 text-center">
                <Receipt className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">Belum ada jenis iuran</p>
                <Button className="mt-4" onClick={() => handleOpenModal()}>
                  Tambah Jenis Iuran
                </Button>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Add/Edit Modal */}
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={selectedType ? "Edit Jenis Iuran" : "Tambah Jenis Iuran"}
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Nama Jenis Iuran"
              placeholder="Contoh: Iuran Kebersihan"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              required
            />
            <Input
              label="Deskripsi (Opsional)"
              placeholder="Deskripsi singkat"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
            />
            <Input
              label="Nominal"
              type="number"
              placeholder="50000"
              value={formData.amount}
              onChange={(e) =>
                setFormData({ ...formData, amount: e.target.value })
              }
              required
            />
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.is_recurring}
                  onChange={(e) =>
                    setFormData({ ...formData, is_recurring: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                />
                <span className="text-sm text-gray-700">Iuran Berulang</span>
              </label>
            </div>
            {formData.is_recurring && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Periode
                </label>
                <select
                  value={formData.recurring_period}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      recurring_period: e.target.value,
                    })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                >
                  <option value="monthly">Bulanan</option>
                  <option value="yearly">Tahunan</option>
                </select>
              </div>
            )}
            <div className="flex justify-end gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsModalOpen(false)}
              >
                Batal
              </Button>
              <Button
                type="submit"
                isLoading={createMutation.isPending || updateMutation.isPending}
              >
                {selectedType ? "Simpan" : "Tambah"}
              </Button>
            </div>
          </form>
        </Modal>

        {/* Delete Confirmation */}
        <ConfirmDialog
          isOpen={!!deleteId}
          onClose={() => setDeleteId(null)}
          onConfirm={handleDelete}
          title="Hapus Jenis Iuran"
          description="Apakah Anda yakin ingin menghapus jenis iuran ini? Tindakan ini tidak dapat dibatalkan."
          isLoading={deleteMutation.isPending}
        />
      </div>
    </DashboardLayout>
  );
}
