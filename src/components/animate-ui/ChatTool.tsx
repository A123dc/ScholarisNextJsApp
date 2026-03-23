"use client";

import { useRef, useEffect, useState, useCallback, useMemo } from "react";
import { Send, Loader2, FileText, Paperclip, X, Download, User, MessageCircle, AlertCircle, RotateCcw } from "lucide-react";
import { IEnrichRequestType, IGetContent, IGetMessage } from "@/types/requestType";
import { showToast } from "@/components/ui/showToast";
import { Button } from "@/components/ui/button";
import { RequestChatSkeleton } from "../features/requests/RequestChatSkeleton";
import { uploadMessageAttachments, uploadLeaveMessageAttachments, genericComment } from "@/actions/requestSubmissionActions";
import { useUserStore } from "@/store/useAuthStore";
import { cn } from "@/lib/utils";

interface RequestChatProps {
  requestCode: string;
  studentUserCode: string;
  requestStatus?: string;
  parentCode?: string;
  messages?: IGetMessage[];
  messagesLoading?: boolean;
  onMessageSent?: () => void;
  disable?: boolean;
}

type OptimisticStatus = "sending" | "sent" | "failed";

interface OptimisticEntry {
  message: IGetMessage;
  status: OptimisticStatus;
  content: string;
  uploadedFile?: { title: string; content_url: string; type_code: "DOCUMENT" };
}

function formatTime(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
}

function groupMessagesByDate(messages: IGetMessage[]): Map<string, IGetMessage[]> {
  const groups = new Map<string, IGetMessage[]>();

  messages.forEach((msg) => {
    const date = new Date(msg.sent_at);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    let dateKey: string;
    if (date.toDateString() === today.toDateString()) {
      dateKey = "Aujourd'hui";
    } else if (date.toDateString() === yesterday.toDateString()) {
      dateKey = "Hier";
    } else {
      dateKey = date.toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "long",
        year: date.getFullYear() !== today.getFullYear() ? "numeric" : undefined,
      });
    }

    if (!groups.has(dateKey)) {
      groups.set(dateKey, []);
    }
    groups.get(dateKey)!.push(msg);
  });

  return groups;
}

const MessageBubble = ({
  message,
  isStudent,
  authorName,
  optimisticStatus,
  onRetry,
}: {
  message: IGetMessage;
  isStudent: boolean;
  authorName: string;
  optimisticStatus?: OptimisticStatus;
  onRetry?: () => void;
}) => {
  const activeContents =
    message.contents?.filter(
      (content: IGetContent) => content.status_code === "ACTIVE" && content.is_active === 1
    ) || [];

  const isSending = optimisticStatus === "sending";
  const isFailed = optimisticStatus === "failed";

  return (
    <div
      className={cn(
        "flex gap-2 max-w-[85%] sm:max-w-[70%]",
        isStudent ? "ml-auto flex-row-reverse" : "mr-auto"
      )}
    >
      {!isStudent && (
        <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-white bg-muted-foreground/60">
          <User className="w-3 h-3" />
        </div>
      )}

      <div
        className={cn(
          "rounded-2xl px-3 py-2 max-w-full",
          isStudent ? "bg-blue-500 text-white rounded-tr-sm" : "bg-muted rounded-tl-sm",
          isFailed && "ring-1 ring-red-400/60"
        )}
      >
        {!isStudent && (
          <p className="text-[10px] font-medium text-foreground/80 mb-0.5">{authorName}</p>
        )}

        {message.content && (
          <p
            className={cn(
              "text-sm whitespace-pre-wrap break-words leading-relaxed",
              isStudent ? "text-white" : "text-foreground",
              (isSending || isFailed) && "opacity-80"
            )}
          >
            {message.content}
          </p>
        )}

        {activeContents.length > 0 && (
          <div className={cn("space-y-1", message.content && "mt-2")}>
            {activeContents.map((content: IGetContent) => (
              <a
                key={content.content_code}
                href={content.content_url}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  "flex items-center gap-2 text-xs px-2 py-1.5 rounded-lg transition-colors",
                  isStudent
                    ? "bg-white/20 hover:bg-white/30 text-white"
                    : "bg-background hover:bg-background/80 text-foreground"
                )}
              >
                <FileText className="w-3.5 h-3.5 flex-shrink-0" />
                <span className="truncate flex-1 max-w-[150px]">{content.title}</span>
                <Download className="w-3 h-3 flex-shrink-0 opacity-60" />
              </a>
            ))}
          </div>
        )}

        <div
          className={cn(
            "flex items-center gap-1 mt-1",
            isStudent ? "justify-end" : "justify-start"
          )}
        >
          <span className={cn("text-[10px]", isStudent ? "text-white/70" : "text-muted-foreground")}>
            {formatTime(message.sent_at)}
          </span>

          {isSending && <Loader2 className="w-2.5 h-2.5 animate-spin text-white/70" />}

          {isFailed && (
            <>
              <AlertCircle className="w-2.5 h-2.5 text-red-300 flex-shrink-0" />
              <button
                type="button"
                onClick={onRetry}
                className="flex items-center gap-0.5 text-[10px] text-red-300 hover:text-red-200 transition-colors"
                title="Renvoyer"
              >
                <RotateCcw className="w-2.5 h-2.5" />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export function ChatTool({
  requestCode,
  studentUserCode,
  requestStatus,
  parentCode,
  messages: externalMessages,
  messagesLoading: externalMessagesLoading,
  onMessageSent,
  disable = false,
}: RequestChatProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [optimisticEntries, setOptimisticEntries] = useState<OptimisticEntry[]>([]);

  const sessionUser = useUserStore((s) => s.user);
  const currentUserCode = sessionUser?.user?.user_code ?? null;

  const messagesLoading = externalMessagesLoading;

  const allMessages = useMemo(() => {
    const messages = externalMessages ?? [];
    const combined = [...messages, ...optimisticEntries.map((e) => e.message)];
    return combined.sort(
      (a, b) => new Date(a.sent_at).getTime() - new Date(b.sent_at).getTime()
    );
  }, [externalMessages, optimisticEntries]);

  const groupedMessages = useMemo(() => groupMessagesByDate(allMessages), [allMessages]);

  // Quand les vrais messages arrivent (après refetch), supprimer uniquement les entrées
  // 'sent'. Les 'sending' (API en cours) et 'failed' (retry) restent intacts.
  useEffect(() => {
    setOptimisticEntries((prev) => prev.filter((e) => e.status !== "sent"));
  }, [externalMessages]);

  const scrollToBottom = useCallback((smooth = true) => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: smooth ? "smooth" : "instant" });
    }
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [allMessages.length, scrollToBottom]);

  const adjustTextareaHeight = useCallback(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      const newHeight = Math.min(textarea.scrollHeight, 120);
      textarea.style.height = `${newHeight}px`;
    }
  }, []);

  useEffect(() => {
    adjustTextareaHeight();
  }, [inputValue, adjustTextareaHeight]);

  // Logique d'envoi partagée entre envoi initial et retry
  const sendMessage = useCallback(
    async (
      optimisticId: string,
      content: string,
      uploadedFile?: { title: string; content_url: string; type_code: "DOCUMENT" }
    ) => {
      if (!parentCode) {
        setOptimisticEntries((prev) =>
          prev.map((e) =>
            e.message.message_code === optimisticId ? { ...e, status: "failed" as OptimisticStatus } : e
          )
        );
        showToast({ variant: "error-solid", message: "Impossible d'envoyer le message" });
        return;
      }

      const payload: IEnrichRequestType = {
        content: content || "",
        ...(uploadedFile && { file: uploadedFile }),
      };

      try {
        const result = await genericComment(requestCode, parentCode, payload);
        if (result.code === "success") {
          setOptimisticEntries((prev) =>
            prev.map((e) =>
              e.message.message_code === optimisticId ? { ...e, status: "sent" as OptimisticStatus } : e
            )
          );
          onMessageSent?.();
        } else {
          setOptimisticEntries((prev) =>
            prev.map((e) =>
              e.message.message_code === optimisticId ? { ...e, status: "failed" as OptimisticStatus } : e
            )
          );
          showToast({ variant: "error-solid", message: result.error || "Erreur lors de l'envoi" });
        }
      } catch (err: unknown) {
        setOptimisticEntries((prev) =>
          prev.map((e) =>
            e.message.message_code === optimisticId ? { ...e, status: "failed" as OptimisticStatus } : e
          )
        );
        const errorMessage = err instanceof Error ? err.message : "Erreur lors de l'envoi";
        showToast({ variant: "error-solid", message: errorMessage });
      }
    },
    [requestCode, parentCode, onMessageSent]
  );

  const handleSubmitMessage = useCallback(async () => {
    const content = inputValue.trim();

    if (!content && !selectedFile) {
      showToast({
        variant: "error-solid",
        message: "Veuillez saisir un message ou joindre un fichier",
      });
      return;
    }

    const optimisticId = `optimistic-${Date.now()}`;
    const authorCode = currentUserCode ?? studentUserCode;
    const optimisticMessage: IGetMessage = {
      message_code: optimisticId,
      channel_code: "",
      author_user_code: authorCode,
      parent_message_code: null,
      content: content,
      sent_at: new Date().toISOString(),
      edited_at: null,
      status: "SENT",
      author: {
        user_code: authorCode,
        first_name: "Moi",
        last_name: "",
        email: "",
        created_at: 0,
        updated_at: 0,
        last_login_at: 0,
        status_code: "ACTIVE",
      },
      contents: [],
    };

    // Afficher immédiatement avec le statut 'sending'
    setOptimisticEntries((prev) => [
      ...prev,
      { message: optimisticMessage, status: "sending", content },
    ]);

    // Reset le formulaire
    setInputValue("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
    const currentFile = selectedFile;
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";

    let uploadedFile: { title: string; content_url: string; type_code: "DOCUMENT" } | undefined;

    if (currentFile) {
      setUploadingFile(true);
      try {
        const uploadResult = parentCode
          ? await uploadLeaveMessageAttachments([currentFile], requestCode)
          : await uploadMessageAttachments([currentFile], requestCode);

        if (uploadResult.code !== "success" || !uploadResult.data?.length) {
          showToast({
            variant: "error-solid",
            message: uploadResult.error || "Erreur lors de l'upload",
          });
          setOptimisticEntries((prev) =>
            prev.map((e) =>
              e.message.message_code === optimisticId ? { ...e, status: "failed" as OptimisticStatus } : e
            )
          );
          setUploadingFile(false);
          return;
        }

        const attachment = uploadResult.data[0];
        uploadedFile = {
          title: attachment.file_name || currentFile.name,
          content_url: attachment.file_url || "",
          type_code: "DOCUMENT",
        };

        // Stocker le fichier uploadé pour un éventuel retry
        setOptimisticEntries((prev) =>
          prev.map((e) =>
            e.message.message_code === optimisticId ? { ...e, uploadedFile } : e
          )
        );
      } catch {
        showToast({ variant: "error-solid", message: "Erreur lors de l'upload du fichier" });
        setOptimisticEntries((prev) =>
          prev.map((e) =>
            e.message.message_code === optimisticId ? { ...e, status: "failed" as OptimisticStatus } : e
          )
        );
        setUploadingFile(false);
        return;
      } finally {
        setUploadingFile(false);
      }
    }

    await sendMessage(optimisticId, content, uploadedFile);
  }, [inputValue, selectedFile, currentUserCode, studentUserCode, requestCode, parentCode, sendMessage]);

  // Retry : remet en 'sending' et renvoie avec le même contenu
  const handleRetry = useCallback(
    async (entry: OptimisticEntry) => {
      setOptimisticEntries((prev) =>
        prev.map((e) =>
          e.message.message_code === entry.message.message_code
            ? { ...e, status: "sending" as OptimisticStatus }
            : e
        )
      );
      await sendMessage(entry.message.message_code, entry.content, entry.uploadedFile);
    },
    [sendMessage]
  );

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      showToast({ variant: "error-solid", message: "Fichier trop volumineux (max 5MB)" });
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    setSelectedFile(file);
  }, []);

  const handleRemoveFile = useCallback(() => {
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, []);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputValue(e.target.value);
  }, []);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleSubmitMessage();
      }
    },
    [handleSubmitMessage]
  );

  const canSendMessage =
    !disable &&
    requestStatus !== "RESOLVED" &&
    requestStatus !== "REJECTED" &&
    requestStatus !== "APPROVED" &&
    requestStatus !== "CANCELLED";

  const isLoading = uploadingFile;

  const isInitialLoad = messagesLoading && allMessages.length === 0;
  if (isInitialLoad) {
    return <RequestChatSkeleton />;
  }

  return (
    <div className="flex flex-col h-full">
      {/* Zone des messages */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-4 min-h-0 max-h-[400px] sm:max-h-[500px]">
        {allMessages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground py-12">
            <MessageCircle className="w-10 h-10 mb-2 opacity-40" />
            <p className="text-sm">Aucun message</p>
          </div>
        ) : (
          Array.from(groupedMessages.entries()).map(([date, msgs]) => (
            <div key={date} className="space-y-3">
              <div className="flex items-center justify-center">
                <span className="text-[10px] text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                  {date}
                </span>
              </div>

              {msgs.map((message) => {
                const isCurrentUser =
                  currentUserCode != null && message.author_user_code === currentUserCode;
                const authorName = message.author
                  ? `${message.author.first_name} ${message.author.last_name}`.trim()
                  : "Admin";
                const optimisticEntry = optimisticEntries.find(
                  (e) => e.message.message_code === message.message_code
                );

                return (
                  <MessageBubble
                    key={message.message_code}
                    message={message}
                    isStudent={isCurrentUser}
                    authorName={authorName}
                    optimisticStatus={optimisticEntry?.status}
                    onRetry={
                      optimisticEntry?.status === "failed"
                        ? () => handleRetry(optimisticEntry)
                        : undefined
                    }
                  />
                );
              })}
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Zone de saisie */}
      {canSendMessage && (
        <div className="border-t bg-background p-3">
          {selectedFile && (
            <div className="flex items-center gap-2 mb-2 px-3 py-1.5 bg-muted rounded-lg text-sm">
              <FileText className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              <span className="truncate flex-1 text-foreground">{selectedFile.name}</span>
              <button
                type="button"
                onClick={handleRemoveFile}
                disabled={isLoading}
                className="p-0.5 hover:bg-background rounded transition-colors"
              >
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>
          )}

          <div className="flex items-end gap-1 rounded-2xl bg-muted/80 border border-border/50 overflow-hidden">
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
              onChange={handleFileSelect}
              className="hidden"
              disabled={isLoading}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isLoading}
              className={cn(
                "p-2.5 flex-shrink-0 transition-colors",
                "text-muted-foreground hover:text-foreground hover:bg-muted/50",
                "disabled:opacity-50 disabled:cursor-not-allowed"
              )}
            >
              <Paperclip className="w-5 h-5" />
            </button>

            <div className="flex-1 min-w-0 flex items-end">
              <textarea
                ref={textareaRef}
                value={inputValue}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                placeholder="Écrire un message..."
                disabled={isLoading}
                rows={1}
                className={cn(
                  "w-full resize-none bg-transparent border-0 px-2 py-2.5",
                  "text-sm placeholder:text-muted-foreground",
                  "focus:outline-none focus:ring-0",
                  "disabled:opacity-50 disabled:cursor-not-allowed",
                  "min-h-[40px] max-h-[120px] overflow-y-auto"
                )}
              />
            </div>

            <Button
              type="button"
              size="icon"
              onClick={handleSubmitMessage}
              disabled={isLoading || (!inputValue.trim() && !selectedFile)}
              className={cn(
                "h-9 w-9 rounded-full flex-shrink-0 m-1",
                "bg-blue-500 hover:bg-blue-600 text-white border-0"
              )}
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
