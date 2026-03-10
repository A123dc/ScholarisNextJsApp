"use client";

import { useRef, useCallback, useState } from "react";
import Image from "next/image";
import { useDropzone } from "react-dropzone";
import { Loader2, Upload, X, FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { showToast } from "@/components/ui/showToast";

export interface FileUploadProps {
  value?: string;
  onChange: (url: string) => void;
  onUpload: (file: File) => Promise<string>;
  accept?: string | Record<string, string[]>;
  maxSize?: number;
  disabled?: boolean;
  label?: string;
  placeholder?: string;
  showPreview?: boolean;
  id?: string;
  className?: string;
}

function normalizeAccept(
  accept?: string | Record<string, string[]>
): Record<string, string[]> | undefined {
  if (!accept) return undefined;
  if (typeof accept === "string") {
    const entries = accept.split(",").map((s) => s.trim());
    const record: Record<string, string[]> = {};
    entries.forEach((entry) => {
      record[entry] = [];
    });
    return record;
  }
  return accept;
}

function formatMaxSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${bytes / (1024 * 1024)} Mo`;
  if (bytes >= 1024) return `${bytes / 1024} Ko`;
  return `${bytes} o`;
}

export function FileUpload({
  value,
  onChange,
  onUpload,
  accept,
  maxSize = 5 * 1024 * 1024,
  disabled = false,
  label,
  placeholder = "Glissez un fichier ici ou parcourez",
  showPreview = false,
  id = "file-upload",
  className,
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const isImageUrl = showPreview && value && /\.(jpe?g|png|gif|webp)(\?|$)/i.test(value);

  const validateFile = useCallback(
    (file: File): boolean => {
      if (file.size > maxSize) {
        showToast({
          variant: "error-solid",
          message: `Fichier trop volumineux (max ${formatMaxSize(maxSize)})`,
        });
        return false;
      }
      const normalized = normalizeAccept(accept);
      if (normalized) {
        const acceptedTypes = Object.keys(normalized);
        const match = acceptedTypes.some((mime) => {
          if (mime.endsWith("/*")) {
            const prefix = mime.slice(0, -1);
            return file.type.startsWith(prefix);
          }
          return file.type === mime;
        });
        if (!match) {
          showToast({
            variant: "error-solid",
            message: "Type de fichier non accepté",
          });
          return false;
        }
      }
      return true;
    },
    [accept, maxSize]
  );

  const [uploading, setUploading] = useState(false);

  const processFile = useCallback(
    async (file: File) => {
      if (!validateFile(file)) return;
      setUploading(true);
      try {
        const url = await onUpload(file);
        onChange(url);
      } catch (err) {
        const message = err instanceof Error ? err.message : "Erreur lors du téléversement";
        showToast({
          variant: "error-solid",
          message,
        });
      } finally {
        setUploading(false);
        if (inputRef.current) inputRef.current.value = "";
      }
    },
    [onUpload, onChange, validateFile]
  );

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  const isDisabled = disabled || uploading;
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: normalizeAccept(accept),
    maxSize,
    maxFiles: 1,
    disabled: isDisabled,
    noClick: true,
    noKeyboard: true,
  });

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  const handleBrowseClick = useCallback(() => {
    if (disabled) return;
    inputRef.current?.click();
  }, [disabled]);

  const handleClear = useCallback(() => {
    onChange("");
    if (inputRef.current) inputRef.current.value = "";
  }, [onChange]);

  const acceptAttr =
    typeof accept === "string"
      ? accept
      : typeof accept === "object" && accept
        ? Object.keys(accept).join(",")
        : undefined;

  return (
    <div className={cn("space-y-1", className)}>
      {label && (
        <Label htmlFor={id} className="block">
          {label}
        </Label>
      )}
      {/* Hidden input for "Parcourir" button */}
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={acceptAttr}
        onChange={handleInputChange}
        className="hidden"
        disabled={isDisabled}
      />

      {value && (showPreview && isImageUrl) ? (
        <div className="flex items-center gap-3 rounded-md border border-input bg-muted/30 p-3">
          <Image
            src={value}
            alt="Aperçu"
            width={64}
            height={64}
            className="rounded-md object-cover"
          />
          <div className="flex-1 min-w-0">
            <p className="text-sm text-muted-foreground truncate">Image sélectionnée</p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={handleClear}
            disabled={isDisabled}
            className="shrink-0"
          >
            <X className="size-4" />
          </Button>
        </div>
      ) : (
        <div
          {...getRootProps()}
          className={cn(
            "flex flex-col items-center justify-center gap-2 rounded-md border border-dashed p-6 transition-colors",
            isDragActive && "border-primary/50 bg-muted/50",
            isDisabled && "pointer-events-none opacity-50",
            !isDisabled && "cursor-pointer hover:bg-muted/30 hover:border-muted-foreground/25"
          )}
        >
          <input {...getInputProps()} />
          {uploading ? (
            <>
              <Loader2 className="size-8 text-muted-foreground animate-spin" />
              <p className="text-sm text-muted-foreground">Téléversement...</p>
            </>
          ) : (
            <>
              <Upload className="size-8 text-muted-foreground" />
              <p className="text-sm text-muted-foreground text-center">
                {placeholder}
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  handleBrowseClick();
                }}
                disabled={isDisabled}
              >
                <FileText className="size-4" />
                Parcourir
              </Button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
