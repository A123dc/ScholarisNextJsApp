"use client";

import React, { useState, useMemo } from "react";
import { 
  Building2, User, Phone, 
  Search, Loader2, ShieldCheck, CheckCircle, 
  CalendarCheck,
  Mail,
  MapPin,
  UserCheck,
  Users
} from "lucide-react";
import { 
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter 
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import Badge from '@/components/custom-ui/Badge'; 
import { Combobox, Option } from "@/components/ui/Combobox";
import { useVerifyPartnerLocation } from "@/hooks/feature/plannification-area/useplanningInternshipArea";
import { useInternshipAreasData } from "@/hooks/feature/feedback/areas/useInternshipAreasData";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onVerified: (locationCode: string) => void;
}

export const DialogVerifyLocationModal = ({ isOpen, onClose, onVerified }: Props) => {
  const [selectedCode, setSelectedCode] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false); // Tracking the final activation state
  
  const { sites, isLoading: loadingSites } = useInternshipAreasData();
  const { verify, datav, loadingv, reset } = useVerifyPartnerLocation();

  const siteOptions = useMemo((): Option[] => {
    return sites.map((site) => ({
      label: site.location.location_name,
      value: site.location.location_code,
    }));
  }, [sites]);

  const handleVerify = async () => {
    await verify(selectedCode);
  };

  // Form submission handler
  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!datav) return;

    setIsSubmitting(true);
    try {
      // Simulate/Handle the activation logic
      await onVerified(datav.location.location_code);
      onClose();
      reset();
      setSelectedCode("");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 overflow-hidden flex flex-col">
        <DialogHeader className="p-6 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
          <DialogTitle className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-indigo-600" />
            Vérification du Terrain de Stage
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-5">
          <form id="verify-location-form" onSubmit={onSubmit} className="space-y-6">
            
            {/* SELECTION SECTION */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">
                Sélectionner un site à vérifier
              </label>
              <Combobox
                options={siteOptions}
                value={selectedCode}
                placeholder={loadingSites ? "Chargement des sites..." : "Rechercher un terrain..."}
                emptyMessage="Aucun terrain trouvé."
                onChange={(value) => {
                  setSelectedCode(value);
                  reset();
                }}
                disabled={loadingv || loadingSites || isSubmitting}
              />
            </div>

            {/* PRE-VERIFICATION BUTTON (Triggered before final form submission) */}
            {!datav && (
              <Button 
                type="button" // Important: type="button" so it doesn't trigger form submit
                className="w-full bg-indigo-600 hover:bg-indigo-700 transition-all shadow-md" 
                onClick={handleVerify}
                disabled={!selectedCode || loadingv}
              >
                {loadingv ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Search className="mr-2 h-4 w-4" />
                )}
                {loadingv ? "Recherche en cours..." : "Vérifier les informations"}
              </Button>
            )}

           {/* VERIFICATION PREVIEW CARD */}
{datav && (
  <div className="border border-emerald-200 bg-emerald-50/40 rounded-xl p-5 space-y-5 animate-in fade-in zoom-in-95 duration-300">
    
    {/* 1. Location & Capacity Header */}
    <div className="flex items-start justify-between gap-3">
      <div className="flex gap-3">
        <div className="p-2.5 bg-emerald-100 rounded-xl">
          <Building2 className="h-6 w-6 text-emerald-600" />
        </div>
        <div>
          <h4 className="font-bold text-slate-900 text-lg leading-tight">
            {datav.location.location_name}
          </h4>
          <div className="flex items-center gap-1 text-xs text-slate-500 mt-1">
            <MapPin size={12} />
            <span>{datav.location.address}</span>
          </div>
        </div>
      </div>
      
      {/* Dynamic Capacity Badge */}
      <Badge 
        variant="info" 
        size="sm" 
        label={datav.location.default_capacity} 
        description="Places" 
      />
    </div>

    {/* 2. Primary Contact Section */}
    <div className="bg-white/60 border border-emerald-100 rounded-lg p-3 space-y-2">
      <p className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider px-1">
        Responsable Principal
      </p>
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center gap-2 text-sm text-slate-800">
          <UserCheck className="h-4 w-4 text-emerald-500" />
          <span className="font-semibold">
            {datav.primary_person.first_name} {datav.primary_person.last_name}
          </span>
          {datav.primary_person.occupation && (
             <span className="text-xs text-slate-400 font-normal">({datav.primary_person.occupation})</span>
          )}
        </div>
        <div className="grid grid-cols-2 gap-2 ml-6">
          <div className="flex items-center gap-1.5 text-xs text-slate-600">
            <Phone size={12} className="text-slate-400" />
            {datav.primary_person.phone_number}
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-600">
            <Mail size={12} className="text-slate-400" />
            <span className="truncate">{datav.primary_person.email}</span>
          </div>
        </div>
      </div>
    </div>

    {/* 3. Secondary Contacts List (Using datav.contacts) */}
    {datav.contacts.length > 0 && (
      <div className="space-y-2">
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
          <Users size={12} /> Contacts Additionnels ({datav.contacts.length})
        </p>
        <div className="grid grid-cols-1 gap-2">
          {datav.contacts.map((contact) => (
            <div key={contact.entity_contact_code} className="flex items-center justify-between bg-slate-100/50 rounded-md p-2 border border-slate-200/50">
              <div className="flex flex-col">
                <span className="text-xs font-medium text-slate-700">
                  {contact.person.first_name} {contact.person.last_name}
                </span>
                <span className="text-[10px] text-slate-400">{contact.relationship_type_code}</span>
              </div>
              <div className="flex gap-2">
                <a href={`tel:${contact.person.phone_number}`} className="p-1 hover:bg-white rounded text-slate-400 hover:text-emerald-600">
                  <Phone size={12} />
                </a>
                <a href={`mailto:${contact.person.email}`} className="p-1 hover:bg-white rounded text-slate-400 hover:text-blue-600">
                  <Mail size={12} />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    )}

    {/* 4. Availability & Notes */}
    <div className="flex items-center justify-between pt-2 border-t border-emerald-100">
       <div className="flex items-center gap-2">
          <CalendarCheck size={14} className="text-emerald-500" />
          <span className="text-xs font-medium text-slate-600">Disponibilité:</span>
          <span className="text-xs text-slate-500">{datav.location.availability}</span>
       </div>
    </div>

    <Badge 
      variant="success" 
      size="sm"
      icon={CheckCircle}
      label="TERRAIN PRÊT"
      description="Toutes les informations sont vérifiées"
      className="w-full justify-center py-2.5 shadow-sm"
    />
  </div>
)}
          </form>
        </div>

        <DialogFooter className="p-6 border-t bg-slate-50 gap-3">
          <Button 
            variant="ghost" 
            onClick={onClose} 
            disabled={isSubmitting}
          >
            Annuler
          </Button>
          <Button 
            type="submit" 
            form="verify-location-form" // Links to the form ID above
            disabled={!datav || isSubmitting}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Activation...
              </>
            ) : (
              "Activer l'assignation"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};