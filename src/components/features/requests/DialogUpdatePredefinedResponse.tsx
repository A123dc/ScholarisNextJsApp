"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Edit } from "lucide-react";

interface PredefinedResponse {
  id: string;
  title: string;
  category: string;
  content: string;
  createdAt: string;
}

interface DialogUpdatePredefinedResponseProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedResponse: PredefinedResponse | null;
  categories: string[];
  onUpdate: (id: string, data: { title: string; category: string; content: string }) => Promise<void>;
}

export function DialogUpdatePredefinedResponse({
  open,
  onOpenChange,
  selectedResponse,
  categories,
  onUpdate,
}: DialogUpdatePredefinedResponseProps) {
  const [formData, setFormData] = useState({
    title: "",
    category: "",
    content: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Update form data when selectedResponse changes
  useEffect(() => {
    if (open && selectedResponse) {
      setFormData({
        title: selectedResponse.title,
        category: selectedResponse.category,
        content: selectedResponse.content,
      });
    }
  }, [open, selectedResponse]);

  // Reset form when dialog closes
  useEffect(() => {
    if (!open) {
      setFormData({ title: "", category: "", content: "" });
    }
  }, [open]);

  const handleSubmit = async () => {
    if (!selectedResponse || !formData.title || !formData.category || !formData.content) {
      return;
    }

    setIsSubmitting(true);
    try {
      await onUpdate(selectedResponse.id, formData);
      onOpenChange(false);
    } catch (error) {
      console.error("Error updating predefined response:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    if (isSubmitting) return;
    setFormData({ title: "", category: "", content: "" });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleCancel}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Edit className="w-6 h-6 text-blue-600" />
            Modifier la réponse prédéfinie
          </DialogTitle>
          <DialogDescription>
            Modifiez le contenu de cette réponse prédéfinie
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-4">
          {/* Titre */}
          <div className="space-y-2">
            <Label htmlFor="editTitle" className="text-sm font-semibold">
              Titre de la réponse *
            </Label>
            <Input
              id="editTitle"
              placeholder="Ex: Relevé de notes disponible"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              className="h-11"
              disabled={isSubmitting}
            />
          </div>

          {/* Catégorie */}
          <div className="space-y-2">
            <Label htmlFor="editCategory" className="text-sm font-semibold">
              Catégorie *
            </Label>
            <Select
              value={formData.category}
              onValueChange={(value) =>
                setFormData({ ...formData, category: value })
              }
              disabled={isSubmitting}
            >
              <SelectTrigger id="editCategory" className="h-11">
                <SelectValue placeholder="Sélectionnez une catégorie" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Contenu */}
          <div className="space-y-2">
            <Label htmlFor="editContent" className="text-sm font-semibold">
              Contenu de la réponse *
            </Label>
            <Textarea
              id="editContent"
              placeholder="Rédigez le contenu de votre réponse prédéfinie..."
              value={formData.content}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  content: e.target.value,
                })
              }
              rows={6}
              className="resize-none"
              disabled={isSubmitting}
            />
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            variant="outline"
            onClick={handleCancel}
            disabled={isSubmitting}
            className="w-full sm:w-auto"
          >
            Annuler
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={
              !formData.title ||
              !formData.category ||
              !formData.content ||
              isSubmitting
            }
            className="bg-blue-600 hover:bg-blue-700 w-full sm:w-auto"
          >
            <Edit className="w-4 h-4 mr-2" />
            Enregistrer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

