"use client";

import { DashboardLayout } from "@/components/layout";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Button,
  Input,
  Avatar,
  Badge,
  Modal,
  ConfirmDialog,
} from "@/components/ui";
import {
  useAdministrators,
  useCreateAdministrator,
  useUpdateAdministrator,
  useDeleteAdministrator,
} from "@/hooks/useSettings";
import { Plus, Edit2, Trash2, Shield, Mail, Phone } from "lucide-react";
import { useState } from "react";
import type { Administrator } from "@/types";

export default function AdministratorsPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAdmin, setSelectedAdmin] = useState<Administrator | null>(
    null,
  );
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    role: "admin",
    password: "",
  });

  const { data: administrators, isLoading } = useAdministrators();
  const createMutation = useCreateAdministrator();
  const updateMutation = useUpdateAdministrator();
  const deleteMutation = useDeleteAdministrator();

  const handleOpenModal = (admin?: Administrator) => {
    if (admin) {
      setSelectedAdmin(admin);
      setFormData({
        name: admin.name,
        email: admin.email,
        phone: admin.phone || "",
        role: admin.role,
        password: "",
      });
    } else {
      setSelectedAdmin(null);
      setFormData({
        name: "",
        email: "",
        phone: "",
        role: "admin",
        password: "",
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = new FormData();
    data.append("name", formData.name);
    data.append("email", formData.email);
    data.append("phone", formData.phone);
    data.append("role", formData.role);
    if (formData.password) {
      data.append("password", formData.password);
    }

    if (selectedAdmin) {
      updateMutation.mutate(
        { id: selectedAdmin.id, data },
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

  const getRoleBadge = (role: string) => {
    switch (role) {
      case "super_admin":
        return <Badge variant="danger">Super Admin</Badge>;
      case "admin":
        return <Badge variant="primary">Admin</Badge>;
      case "treasurer":
        return <Badge variant="warning">Bendahara</Badge>;
      case "secretary":
        return <Badge variant="info">Sekretaris</Badge>;
      default:
        return <Badge variant="secondary">{role}</Badge>;
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Administrator</h1>
            <p className="text-gray-500">
              Kelola pengurus dan administrator sistem
            </p>
          </div>
          <Button
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => handleOpenModal()}
          >
            Tambah Administrator
          </Button>
        </div>

        {/* Administrators List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {isLoading ? (
            [...Array(6)].map((_, i) => (
              <Card key={i}>
                <CardContent className="py-6">
                  <div className="animate-pulse flex items-center gap-4">
                    <div className="h-12 w-12 bg-gray-200 rounded-full" />
                    <div className="space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-24" />
                      <div className="h-3 bg-gray-200 rounded w-32" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : administrators && administrators.length > 0 ? (
            administrators.map((admin) => (
              <Card key={admin.id}>
                <CardContent className="py-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                      <Avatar src={admin.avatar} name={admin.name} size="lg" />
                      <div>
                        <h3 className="font-semibold text-gray-900">
                          {admin.name}
                        </h3>
                        <div className="mt-1">{getRoleBadge(admin.role)}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleOpenModal(admin)}
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDeleteId(admin.id)}
                      >
                        <Trash2 className="h-4 w-4 text-danger" />
                      </Button>
                    </div>
                  </div>
                  <div className="mt-4 space-y-2 text-sm text-gray-500">
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      {admin.email}
                    </div>
                    {admin.phone && (
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4" />
                        {admin.phone}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card className="col-span-full">
              <CardContent className="py-12 text-center">
                <Shield className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">Belum ada administrator</p>
                <Button className="mt-4" onClick={() => handleOpenModal()}>
                  Tambah Administrator
                </Button>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Add/Edit Modal */}
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={selectedAdmin ? "Edit Administrator" : "Tambah Administrator"}
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Nama Lengkap"
              placeholder="Masukkan nama lengkap"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              required
            />
            <Input
              label="Email"
              type="email"
              placeholder="email@example.com"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              required
            />
            <Input
              label="Nomor Telepon"
              placeholder="08xxxxxxxxxx"
              value={formData.phone}
              onChange={(e) =>
                setFormData({ ...formData, phone: e.target.value })
              }
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Role
              </label>
              <select
                value={formData.role}
                onChange={(e) =>
                  setFormData({ ...formData, role: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                <option value="admin">Admin</option>
                <option value="treasurer">Bendahara</option>
                <option value="secretary">Sekretaris</option>
              </select>
            </div>
            <Input
              label={
                selectedAdmin
                  ? "Password Baru (kosongkan jika tidak diubah)"
                  : "Password"
              }
              type="password"
              placeholder="••••••••"
              value={formData.password}
              onChange={(e) =>
                setFormData({ ...formData, password: e.target.value })
              }
              required={!selectedAdmin}
            />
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
                {selectedAdmin ? "Simpan" : "Tambah"}
              </Button>
            </div>
          </form>
        </Modal>

        {/* Delete Confirmation */}
        <ConfirmDialog
          isOpen={!!deleteId}
          onClose={() => setDeleteId(null)}
          onConfirm={handleDelete}
          title="Hapus Administrator"
          description="Apakah Anda yakin ingin menghapus administrator ini? Administrator tidak akan dapat mengakses sistem lagi."
          isLoading={deleteMutation.isPending}
        />
      </div>
    </DashboardLayout>
  );
}
