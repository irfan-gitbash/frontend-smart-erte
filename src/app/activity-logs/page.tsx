"use client";

import { DashboardLayout } from "@/components/layout";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Avatar,
  Badge,
} from "@/components/ui";
import { useActivityLogs } from "@/hooks/useSettings";
import { Activity, Clock } from "lucide-react";
import { formatDateTime } from "@/lib/utils";
import { useState } from "react";

export default function ActivityLogsPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useActivityLogs(page);

  const logs = data?.data || [];

  const getActionBadge = (action: string) => {
    if (action.includes("create") || action.includes("add")) {
      return <Badge variant="success">Buat</Badge>;
    }
    if (action.includes("update") || action.includes("edit")) {
      return <Badge variant="info">Edit</Badge>;
    }
    if (action.includes("delete") || action.includes("remove")) {
      return <Badge variant="danger">Hapus</Badge>;
    }
    if (action.includes("login")) {
      return <Badge variant="primary">Login</Badge>;
    }
    if (action.includes("logout")) {
      return <Badge variant="secondary">Logout</Badge>;
    }
    return <Badge variant="secondary">{action}</Badge>;
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Log Aktivitas</h1>
          <p className="text-gray-500">Riwayat aktivitas sistem</p>
        </div>

        {/* Activity Logs */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" />
              Aktivitas Terbaru
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[...Array(10)].map((_, i) => (
                  <div
                    key={i}
                    className="animate-pulse flex items-center gap-4"
                  >
                    <div className="h-10 w-10 bg-gray-200 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-3/4" />
                      <div className="h-3 bg-gray-200 rounded w-1/4" />
                    </div>
                  </div>
                ))}
              </div>
            ) : logs.length === 0 ? (
              <div className="py-12 text-center">
                <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">Belum ada aktivitas</p>
              </div>
            ) : (
              <div className="space-y-4">
                {logs.map((log: any) => (
                  <div
                    key={log.id}
                    className="flex items-start gap-4 py-4 border-b last:border-0"
                  >
                    <Avatar
                      src={log.user?.avatar}
                      name={log.user?.name || "S"}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-gray-900">
                          {log.user?.name || "System"}
                        </span>
                        {getActionBadge(log.action)}
                      </div>
                      <p className="text-sm text-gray-600">{log.description}</p>
                      {log.properties &&
                        Object.keys(log.properties).length > 0 && (
                          <div className="mt-2 text-xs text-gray-500 bg-gray-50 rounded p-2">
                            <pre className="overflow-x-auto">
                              {JSON.stringify(log.properties, null, 2)}
                            </pre>
                          </div>
                        )}
                    </div>
                    <div className="flex items-center gap-1 text-sm text-gray-500">
                      <Clock className="h-4 w-4" />
                      {formatDateTime(log.created_at)}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Pagination */}
            {data?.meta && data.meta.last_page > 1 && (
              <div className="flex items-center justify-center gap-4 pt-6 border-t mt-6">
                <button
                  onClick={() => setPage(page - 1)}
                  disabled={page === 1}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Sebelumnya
                </button>
                <span className="text-sm text-gray-500">
                  Halaman {page} dari {data.meta.last_page}
                </span>
                <button
                  onClick={() => setPage(page + 1)}
                  disabled={page === data.meta.last_page}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Selanjutnya
                </button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
