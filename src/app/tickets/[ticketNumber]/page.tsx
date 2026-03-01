"use client";

import { useParams, useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/layout";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Button,
  Badge,
  Avatar,
  Textarea,
} from "@/components/ui";
import {
  useTicketDetail,
  useReplyTicket,
  useResolveTicket,
  useCloseTicket,
} from "@/hooks/useTickets";
import {
  ArrowLeft,
  Send,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  Paperclip,
} from "lucide-react";
import Link from "next/link";
import {
  formatDateTime,
  TICKET_STATUS_LABELS,
  TICKET_PRIORITY_LABELS,
} from "@/lib/utils";
import { useState } from "react";

export default function TicketDetailPage() {
  const params = useParams();
  const router = useRouter();
  const ticketNumber = params.ticketNumber as string;
  const [replyMessage, setReplyMessage] = useState("");

  const { data: ticket, isLoading } = useTicketDetail(ticketNumber);
  const replyMutation = useReplyTicket();
  const resolveMutation = useResolveTicket();
  const closeMutation = useCloseTicket();

  const handleReply = () => {
    if (!ticket || !replyMessage.trim()) return;

    const formData = new FormData();
    formData.append("message", replyMessage);

    replyMutation.mutate(
      { id: ticket.id, data: formData },
      {
        onSuccess: () => {
          setReplyMessage("");
        },
      },
    );
  };

  const handleResolve = () => {
    if (!ticket) return;
    resolveMutation.mutate({
      id: ticket.id,
      resolutionNotes: "Tiket telah diselesaikan",
    });
  };

  const handleClose = () => {
    if (!ticket) return;
    closeMutation.mutate(ticket.id);
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/4" />
          <Card>
            <CardContent className="py-12">
              <div className="space-y-4">
                <div className="h-6 bg-gray-200 rounded w-1/2" />
                <div className="h-4 bg-gray-200 rounded w-full" />
                <div className="h-4 bg-gray-200 rounded w-3/4" />
              </div>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  if (!ticket) {
    return (
      <DashboardLayout>
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-gray-500">Tiket tidak ditemukan</p>
            <Link href="/tickets">
              <Button variant="outline" className="mt-4">
                Kembali ke Daftar Tiket
              </Button>
            </Link>
          </CardContent>
        </Card>
      </DashboardLayout>
    );
  }

  const statusMap: Record<
    string,
    "warning" | "info" | "success" | "secondary"
  > = {
    open: "warning",
    in_progress: "info",
    resolved: "success",
    closed: "secondary",
  };

  const priorityMap: Record<
    string,
    "secondary" | "info" | "warning" | "danger"
  > = {
    low: "secondary",
    medium: "info",
    high: "warning",
    urgent: "danger",
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link
              href="/tickets"
              className="p-2 text-gray-600 hover:text-primary hover:bg-gray-100 rounded-lg transition"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                #{ticket.ticket_number}
              </h1>
              <p className="text-gray-500">{ticket.subject}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {ticket.status === "open" || ticket.status === "in_progress" ? (
              <>
                <Button
                  variant="outline"
                  leftIcon={<CheckCircle className="h-4 w-4" />}
                  onClick={handleResolve}
                  isLoading={resolveMutation.isPending}
                >
                  Selesaikan
                </Button>
                <Button
                  variant="secondary"
                  leftIcon={<XCircle className="h-4 w-4" />}
                  onClick={handleClose}
                  isLoading={closeMutation.isPending}
                >
                  Tutup
                </Button>
              </>
            ) : null}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Ticket Content */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar
                      src={ticket.member?.photo || ticket.user?.avatar}
                      name={ticket.member?.name || ticket.user?.name || "U"}
                    />
                    <div>
                      <p className="font-medium">
                        {ticket.member?.name || ticket.user?.name || "Anonim"}
                      </p>
                      <p className="text-sm text-gray-500">
                        {formatDateTime(ticket.created_at)}
                      </p>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 whitespace-pre-wrap">
                  {ticket.description}
                </p>
                {ticket.attachments && ticket.attachments.length > 0 && (
                  <div className="mt-4 pt-4 border-t">
                    <p className="text-sm font-medium text-gray-700 mb-2">
                      Lampiran:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {ticket.attachments.map((attachment, index) => (
                        <a
                          key={index}
                          href={attachment}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 px-3 py-2 bg-gray-100 rounded-lg text-sm hover:bg-gray-200 transition"
                        >
                          <Paperclip className="h-4 w-4" />
                          Lampiran {index + 1}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Replies */}
            {ticket.replies && ticket.replies.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Balasan</h3>
                {ticket.replies.map((reply) => (
                  <Card key={reply.id}>
                    <CardContent className="py-4">
                      <div className="flex items-start gap-3">
                        <Avatar
                          src={reply.user?.avatar}
                          name={reply.user?.name || "U"}
                        />
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <p className="font-medium">
                              {reply.user?.name || "Admin"}
                            </p>
                            <p className="text-sm text-gray-500">
                              {formatDateTime(reply.created_at)}
                            </p>
                          </div>
                          <p className="text-gray-700 whitespace-pre-wrap">
                            {reply.message}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {/* Reply Form */}
            {(ticket.status === "open" || ticket.status === "in_progress") && (
              <Card>
                <CardHeader>
                  <CardTitle>Balas Tiket</CardTitle>
                </CardHeader>
                <CardContent>
                  <Textarea
                    placeholder="Tulis balasan..."
                    rows={4}
                    value={replyMessage}
                    onChange={(e) => setReplyMessage(e.target.value)}
                  />
                  <div className="flex justify-end mt-4">
                    <Button
                      leftIcon={<Send className="h-4 w-4" />}
                      onClick={handleReply}
                      isLoading={replyMutation.isPending}
                      disabled={!replyMessage.trim()}
                    >
                      Kirim Balasan
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Status Card */}
            <Card>
              <CardHeader>
                <CardTitle>Informasi Tiket</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Status</p>
                  <Badge variant={statusMap[ticket.status]} className="text-sm">
                    {TICKET_STATUS_LABELS[ticket.status] || ticket.status}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Prioritas</p>
                  <Badge
                    variant={priorityMap[ticket.priority]}
                    className="text-sm"
                  >
                    {TICKET_PRIORITY_LABELS[ticket.priority] || ticket.priority}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Kategori</p>
                  <p className="font-medium">{ticket.category}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Dibuat</p>
                  <p className="font-medium">
                    {formatDateTime(ticket.created_at)}
                  </p>
                </div>
                {ticket.assignee && (
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Ditangani Oleh</p>
                    <div className="flex items-center gap-2">
                      <Avatar
                        src={ticket.assignee.avatar}
                        name={ticket.assignee.name}
                        size="sm"
                      />
                      <p className="font-medium">{ticket.assignee.name}</p>
                    </div>
                  </div>
                )}
                {ticket.resolved_at && (
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Diselesaikan</p>
                    <p className="font-medium">
                      {formatDateTime(ticket.resolved_at)}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Resolution Notes */}
            {ticket.resolution_notes && (
              <Card>
                <CardHeader>
                  <CardTitle>Catatan Penyelesaian</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700">{ticket.resolution_notes}</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
