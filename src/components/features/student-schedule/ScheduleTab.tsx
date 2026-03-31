'use client'
import React, { useState, useMemo, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Download, Loader2 } from 'lucide-react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import listPlugin from '@fullcalendar/list';
import frLocale from '@fullcalendar/core/locales/fr';
import DialogStudentWeeklyTimetableModal from './modal/DialogStudentWeeklyTimetableModal';
import { useStudentSchedule } from '@/hooks/feature/student-schedule/useStudentScheduleData';
import { CALENDAR_COLORS } from "@/constant";

type CalendarViewType = 'dayGridMonth' | 'timeGridWeek' | 'timeGridDay' | 'listWeek';


interface ScheduleTabProps {
  calendarRef: React.RefObject<FullCalendar | null>;
  calendarView: CalendarViewType;
  handlePrevious: () => void;
  handleNext: () => void;
  handleToday: () => void;
  handleViewChange: (view: CalendarViewType) => void;
  studentCode: string;
  studentName: string;
}

export const ScheduleTab: React.FC<ScheduleTabProps> = ({
  calendarRef, calendarView,
  handlePrevious, handleNext, handleToday, handleViewChange,
  studentCode, studentName
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [currentRange, setCurrentRange] = useState({
    start: new Date().toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0],
  });

  const { scheduleData, isLoading, error } = useStudentSchedule(
    studentCode,
    currentRange.start,
    currentRange.end
  );

  // 3. Transform API Data into FullCalendar Events
  const calendarEvents = useMemo(() => {
    return scheduleData.map((session) => {
      return {
        id: session.session_code,
        title: session.session_title,
        start: session.start_time,
        end: session.end_time,
        extendedProps: {
          teacher: `${session.teacher_first_name} ${session.teacher_last_name}`,
          room: session.resource_name,
          type: session.status_code,
          course: session.course_unit_code,
        }
      };
    });
  }, [scheduleData]);

  // Debug
  useEffect(() => {
    console.log(`[ScheduleTab] Loaded ${scheduleData.length} sessions for ${currentRange.start} to ${currentRange.end}`);
  }, [scheduleData, currentRange]);

  return (
    <>
      <Card className="relative overflow-hidden">
        {isLoading && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/60 backdrop-blur-[1px]">
            <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
          </div>
        )}

        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle>Emploi du Temps</CardTitle>
              <CardDescription>Vos cours et sessions en temps réel</CardDescription>
            </div>

            <div className="flex flex-wrap items-center gap-2">
             {calendarView === 'timeGridWeek' && (
                <Button variant="outline" size="sm" onClick={() => setIsModalOpen(true)}>
                  <Download className="h-4 w-4 mr-2" /> Exporter PDF
                </Button>
              )}

              <div className="flex items-center gap-1 border rounded-lg p-1 bg-slate-50">
                <Button variant="ghost" size="sm" onClick={handlePrevious} className="h-8 w-8 p-0"><ChevronLeft className="h-4 w-4" /></Button>
                <Button variant="ghost" size="sm" onClick={handleToday} className="h-8 px-3 text-xs">Aujourd&apos;hui</Button>
                <Button variant="ghost" size="sm" onClick={handleNext} className="h-8 w-8 p-0"><ChevronRight className="h-4 w-4" /></Button>
              </div>

              <div className="flex items-center gap-1 border rounded-lg p-1 bg-slate-50">
                {(['dayGridMonth', 'timeGridWeek', 'timeGridDay'] as const).map((view) => (
                  <Button
                    key={view}
                    variant={calendarView === view ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => handleViewChange(view)}
                    className="h-8 px-3 text-xs capitalize"
                  >
                    {view.includes('Month') ? 'Mois' : view.includes('Week') ? 'Semaine' : 'Jour'}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <div className="fullcalendar-wrapper">

            <FullCalendar
              ref={calendarRef}
              plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin, listPlugin]}
              initialView={calendarView}
              locale={frLocale}
              headerToolbar={false}
              events={calendarEvents}
              height="auto"
              slotMinTime="07:30:00"
              slotMaxTime="19:30:00"
              allDaySlot={false}
              weekends={false}

              // 4. Update the hook whenever the user navigates the calendar
              datesSet={(dateInfo) => {
                setCurrentRange({
                  start: dateInfo.startStr.split('T')[0],
                  end: dateInfo.endStr.split('T')[0]
                });
              }}

              eventContent={(arg) => {
                const titleColorMap: Record<string, string> = {};

                const getColorForTitle = (title: string) => {
                  if (!titleColorMap[title]) {
                    const randomColor = CALENDAR_COLORS[Math.floor(Math.random() * CALENDAR_COLORS.length)];
                    titleColorMap[title] = randomColor;
                  }
                  return titleColorMap[title];
                };
                const colorClass = `fc-bg-${getColorForTitle(arg.event.title)}`;

                return (
                  <div className={`event-fc-color fc-event-main ${colorClass} rounded-md p-2 h-full flex flex-col justify-between overflow-hidden shadow-sm border-l-4`}>
                    <div className="font-bold text-gray-900 text-[13px] leading-tight break-words whitespace-normal px-1">
                      {arg.event.title}
                    </div>

                    {(arg.event.extendedProps.teacher || arg.event.extendedProps.room) && (
                      <div className="mt-1 flex flex-col gap-0.5 border-t border-black/5 pt-1 px-1">
                        {arg.event.extendedProps.teacher && (
                          <div className="text-[11px] text-gray-700 capitalize flex items-center gap-1">
                            <span className="truncate font-medium">{arg.event.extendedProps.teacher}</span>
                          </div>
                        )}

                        {arg.event.extendedProps.room && (
                          <div className="text-[10px] text-gray-600 uppercase tracking-wider flex items-center">
                            <span className="px-1 truncate">
                              {arg.event.extendedProps.room}
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              }}
            />
          </div>
          {error && <p className="text-destructive text-sm mt-4 font-medium">{error}</p>}
        </CardContent>
      </Card>

      <DialogStudentWeeklyTimetableModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        studentCode={studentCode}
        studentName={studentName}
        startDate={currentRange.start}
        endDate={currentRange.end}
      />
    </>
  );
};