'use client'
import React, { useState, useEffect } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

const Dialog = DialogPrimitive.Root;
const DialogPortal = DialogPrimitive.Portal;
const DialogOverlay = DialogPrimitive.Overlay;
const DialogClose = DialogPrimitive.Close;

const DialogContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & {
    onOpenAutoFocus?: (event: Event) => void;
    onCloseAutoFocus?: (event: Event) => void;
    onEscapeKeyDown?: (event: KeyboardEvent) => void;
    onPointerDownOutside?: (event: Event) => void;
  }
>(({ className, children, ...props }, ref) => (
  <DialogPortal>
    <DialogOverlay className="fixed inset-0 z-50 bg-black/80 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
    <DialogPrimitive.Content
      ref={ref}
      className={cn(
        "fixed left-[50%] top-[50%] z-50 grid w-full translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200",
        "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
        "data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
        // "data-[state=closed]:slide-out-to-top-[48%]"
        // "data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg",
        "rounded-[10px]",
        className
      )}
      {...props}
    >
      {children}
      <DialogClose className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none">
        <X className="h-4 w-4" />
        <span className="sr-only">Close</span>
      </DialogClose>
    </DialogPrimitive.Content>
  </DialogPortal>
));
DialogContent.displayName = DialogPrimitive.Content.displayName;

const DialogHeader = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "flex flex-col space-y-1.5 text-center sm:text-left",
      className
    )}
    {...props}
  />
);
DialogHeader.displayName = "DialogHeader";

const DialogTitle = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    className={cn(
      "text-lg font-semibold leading-none tracking-tight",
      className
    )}
    {...props}
  />
));
DialogTitle.displayName = DialogPrimitive.Title.displayName;

const DialogDescription = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description
    ref={ref}
    className={cn("text-sm text-muted-foreground", className)}
    {...props}
  />
));
DialogDescription.displayName = DialogPrimitive.Description.displayName;

interface GenericModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  onCancel?: () => void;
  onConfirm?: (comment?: string) => void | Promise<void>;
  confirmText?: React.ReactNode;
  cancelText?: string;
  size?: string;
  titleClassName?: string;
  confirmButtonClassName?: string;
  cancelButtonClassName?: string;
  enableComment?: boolean;
  commentLabel?: string;
  commentPlaceholder?: string;
  commentRequired?: boolean;
}

const GenericModal: React.FC<GenericModalProps> = ({
  open,
  onOpenChange,
  title,
  description,
  children,
  onCancel,
  onConfirm,
  confirmText = "Confirm",
  cancelText = "Cancel",
  size = "max-w-lg",
  titleClassName = "",
  confirmButtonClassName = "",
  cancelButtonClassName = "",
  enableComment = false,
  commentLabel = "Commentaire",
  commentPlaceholder = "Ajoutez un commentaire (optionnel)...",
  commentRequired = false,
}) => {
  const [comment, setComment] = useState("");

  // Reset comment when modal closes
  useEffect(() => {
    if (!open) {
      setComment("");
    }
  }, [open]);

  const handleConfirm = () => {
    if (onConfirm) {
      onConfirm(comment.trim() || undefined);
    }
  };

  const canConfirm = !enableComment || !commentRequired || comment.trim().length > 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={size}>
        <DialogHeader className={titleClassName}>
          <DialogTitle className={titleClassName.includes("text-white") ? "text-white" : ""}>
            {title}
          </DialogTitle>
          {description && (
            <DialogDescription className={titleClassName.includes("text-white") ? "text-white/90" : ""}>
              {description}
            </DialogDescription>
          )}
        </DialogHeader>
        
        <div className="w-full mb-4 h-px bg-border" aria-hidden="true" />
        
        <div className="overflow-y-auto max-h-[60vh]">
          {children}
        </div>

        {enableComment && (
          <div className="space-y-2 mt-4">
            <Label htmlFor="modal-comment" className="text-sm font-medium">
              {commentLabel} {commentRequired && <span className="text-red-500">*</span>}
            </Label>
            <Textarea
              id="modal-comment"
              placeholder={commentPlaceholder}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
              className="resize-none"
            />
          </div>
        )}

        <div className="mt-4 w-full h-px bg-border" aria-hidden="true" />
        
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel || (() => onOpenChange(false))}
            className={cancelButtonClassName}
          >
            {cancelText}
          </Button>
          {onConfirm && (
            <Button
              type="button"
              variant="default"
              onClick={handleConfirm}
              disabled={!canConfirm}
              className={cn(
                'bg-primary text-primary-foreground hover:bg-primary/90',
                confirmButtonClassName
              )}
            >
              {confirmText}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default GenericModal;
