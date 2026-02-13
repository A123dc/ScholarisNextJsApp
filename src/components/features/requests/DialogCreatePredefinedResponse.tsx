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
import { Plus } from "lucide-react";

interface DialogCreatePredefinedResponseProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: string[];
  onCreate: (data: { title: string; category: string; content: string }) => Promise<void>;
}

export function DialogCreatePredefinedResponse({
  open,
  onOpenChange,
  categories,
  onCreate,
}: DialogCreatePredefinedResponseProps) {
  const [formData, setFormData] = useState({
    title: "",
    category: "",
    content: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Reset form when dialog closes
  useEffect(() => {
    if (!open) {
      setFormData({ title: "", category: "", content: "" });
    }
  }, [open]);

  const handleSubmit = async () => {
    if (!formData.title || !formData.category || !formData.content) {
      return;
    }

    setIsSubmitting(true);
    try {
      await onCreate(formData);
      onOpenChange(false);
    } catch (error) {
      console.error("Error creating predefined response:", error);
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
            <Plus className="w-6 h-6 text-blue-600" />
            Créer une réponse prédéfinie
          </DialogTitle>
          <DialogDescription>
            Ajoutez une nouvelle réponse prédéfinie à votre bibliothèque
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-4">
          {/* Titre */}
          <div className="space-y-2">
            <Label htmlFor="responseTitle" className="text-sm font-semibold">
              Titre de la réponse *
            </Label>
            <Input
              id="responseTitle"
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
            <Label htmlFor="responseCategory" className="text-sm font-semibold">
              Catégorie *
            </Label>
            <Select
              value={formData.category}
              onValueChange={(value) =>
                setFormData({ ...formData, category: value })
              }
              disabled={isSubmitting}
            >
              <SelectTrigger id="responseCategory" className="h-11">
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
            <Label htmlFor="responseContent" className="text-sm font-semibold">
              Contenu de la réponse *
            </Label>
            <Textarea
              id="responseContent"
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
            <Plus className="w-4 h-4 mr-2" />
            Créer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

