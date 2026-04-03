'use client'

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, Users, CheckCircle2} from 'lucide-react';
import StatCard from '@/components/cards/StatCard';

interface AcademicEvent {
  date: string;
  type: 'examen' | 'soutenance' | 'deliberation' | string;
  titre: string;
}

interface AcademicPlanningProps {
  events: AcademicEvent[];
}

const AcademicPlanning = ({ events }: AcademicPlanningProps) => {
  // Mapping des configurations par type d'événement
  const getEventConfig = (type: string) => {
    switch (type) {
      case 'examen':
        return { variant: 'info', icon: <Clock className="h-3 w-3 mr-1" /> };
      case 'soutenance':
        return { variant: 'purple', icon: <Users className="h-3 w-3 mr-1" /> };
      case 'deliberation':
        return { variant: 'success', icon: <CheckCircle2 className="h-3 w-3 mr-1" /> };
      default:
        return { variant: 'default', icon: null };
    }
  };

  return (
    <Card className="border-none shadow-sm bg-slate-50/50 overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <CardTitle className="flex items-center gap-2 text-lg font-bold">
              <Calendar className="h-5 w-5 text-indigo-600" />
              Planning & Calendrier Académique
            </CardTitle>
            <CardDescription>Événements critiques à venir</CardDescription>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {events.map((evt, idx) => {
            const config = getEventConfig(evt.type);
            return (
              <StatCard
                key={idx}
                title={evt.titre}
                value={evt.date}
                compact
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                variant={config.variant as any}
                className="transition-all hover:shadow-md hover:translate-y-[-2px]"
              >
                <div className="flex items-center mt-1">
                  <Badge 
                    variant="outline" 
                    className="bg-white/80 backdrop-blur-sm border-slate-200 text-[10px] uppercase tracking-wider font-semibold"
                  >
                    {config.icon}
                    {evt.type}
                  </Badge>
                </div>
              </StatCard>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};

export default AcademicPlanning;