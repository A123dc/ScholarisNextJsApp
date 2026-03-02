"use client";

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import Badge from '@/components/custom-ui/Badge';
import { 
  Clock, Calendar, BookOpen, ChevronRight, ChevronDown 
} from 'lucide-react';
import { TeacherTimesheet, TimesheetEntry } from '@/types/teacherTimesheetTypes';

interface TeacherHoursCardsProps {
  week: TeacherTimesheet;
  isExpanded: boolean;
  onToggle: (code: string) => void;
}

export default function TeacherHoursCards({ week, isExpanded, onToggle }: TeacherHoursCardsProps) {
  return (
    <div className="space-y-1.5"> 
      <div 
        className="flex items-center justify-between  p-2 bg-white rounded-lg border border-slate-200 hover:border-blue-400 transition-all cursor-pointer group"
        onClick={() => onToggle(week.timesheet_code)}
      >
        <div className="flex items-center gap-2">
          <div className={`p-1 rounded-md transition-colors ${isExpanded ? 'bg-blue-600 text-white' : 'bg-blue-50 text-blue-600'}`}>
            {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </div>
          <div>
            <h3 className="font-medium leading-none">Semaine {week.week_number}</h3>
            <p className="text-sm text-muted-foreground mt-0.5">
              Mis à jour le {new Date(week.updated_at).toLocaleDateString('fr-FR')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right flex flex-col items-end gap-1">
            <Badge 
              value={week.status_code} 
              label={week.status_code} 
              size="xs" 
            />
            <p className="font-black text-blue-600 leading-none">
              {(week.total_minutes / 60).toFixed(1)}h
            </p>
          </div>
        </div>
      </div>

      {isExpanded && (
        <div className="ml-3 md:ml-6 space-y-1.5 animate-in fade-in slide-in-from-top-1 duration-200">
          {(week.entries ?? []).length > 0 ? (
            week.entries.map((entry: TimesheetEntry) => (
              <Card key={entry.entry_code} className="border-slate-100 shadow-none hover:bg-slate-50/50 p-1">
                <CardContent className="p-1 flex flex-col md:flex-row md:items-center gap-1.5 px-2 md:px-4">
                  {/* Date */}
                  <div className="flex items-center gap-1.5 min-w-[110px]">
                    <Calendar className="w-3.5 h-3.5 text-blue-500" />
                    <span className="text-sm">
                      {entry.entry_date ? new Date(entry.entry_date).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' }) : 'N/A'}
                    </span>
                  </div>

                  {/* Activity Title & Details */}
                  <div className="flex flex-col flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                      <span className="text-sm truncate">
                        {entry.activity_title}
                      </span>
                      <Badge 
                        label={entry.activity_type} 
                        variant="neutral" 
                        size="xs"
                      />
                    </div>
                    {entry.activity_details && (
                      <p className="text-sm ml-5 italic text-slate-400 leading-tight">{entry.activity_details}</p>
                    )}
                  </div>

                  {/* Duration & Time Range */}
                  <div className="flex items-center md:flex-col md:items-end justify-between md:justify-center gap-1 border-t md:border-t-0 pt-1 md:pt-0">
                    <Badge 
                      variant="warning"
                      icon={Clock}
                      label={`${((entry.duration_minutes ?? 0) / 60).toFixed(1)}h`}
                      size="xs"
                    />
                    <span className="text-sm">
                      {new Date(entry.start_time).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} - {new Date(entry.end_time).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <p className="text-[10px] text-slate-400 italic ml-2">Aucun détail.</p>
          )}
        </div>
      )}
    </div>
  );
}