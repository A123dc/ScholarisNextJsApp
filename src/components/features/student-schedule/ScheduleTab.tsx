import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Download, FileText } from 'lucide-react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import listPlugin from '@fullcalendar/list';
import frLocale from '@fullcalendar/core/locales/fr';
import DialogStudentWeeklyTimetableModal from './modal/DialogStudentWeeklyTimetableModal';
import { EventSourceInput } from '@fullcalendar/core/index.js';

// Define the shape of your calendar events based on your page.tsx logic
export interface CalendarEvent {
  id: string;
  title: string;
  start: string;
  end: string;
  backgroundColor: string;
  borderColor: string;
  extendedProps: {
    teacher: string;
    room: string;
    type: string;
    course: string;
  };
}

type CalendarViewType = 'dayGridMonth' | 'timeGridWeek' | 'timeGridDay' | 'listWeek';

interface ScheduleTabProps {
  calendarRef: React.RefObject<FullCalendar | null>;
  // EventSourceInput is the official FullCalendar type for the events array
  calendarEvents: EventSourceInput;
  calendarView: CalendarViewType;
  handlePrevious: () => void;
  handleNext: () => void;
  handleToday: () => void;
  handleViewChange: (view: CalendarViewType) => void;
  studentCode: string;
  studentName: string;
}

export const ScheduleTab: React.FC<ScheduleTabProps> = ({
  calendarRef, calendarEvents, calendarView,
  handlePrevious, handleNext, handleToday, handleViewChange,
  studentCode, studentName
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Helper to get dates from the active calendar view
  const getActiveDates = () => {
    const calendarApi = calendarRef.current?.getApi();
    if (!calendarApi) return { start: '', end: '' };

    const activeStart = calendarApi.view.activeStart;
    const activeEnd = calendarApi.view.activeEnd;

    // Adjusting for FullCalendar's exclusive end date logic
    const adjustedEnd = new Date(activeEnd);
    adjustedEnd.setDate(adjustedEnd.getDate() - 1);

    return {
      start: activeStart.toISOString().split('T')[0],
      end: adjustedEnd.toISOString().split('T')[0],
    };
  };

  const { start, end } = getActiveDates();

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center justify-between w-full sm:w-auto">
              <div>
                <CardTitle>Emploi du Temps</CardTitle>
                <CardDescription>Vos cours et sessions</CardDescription>
              </div>

              {/* Export Button for Mobile (visible only on small screens) */}
              <Button
                variant="outline"
                size="sm"
                className="sm:hidden flex items-center gap-2"
                onClick={() => setIsModalOpen(true)}
              >
                <FileText className="h-4 w-4" /> PDF
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Desktop Export Button */}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsModalOpen(true)}
              >
                <Download className="h-4 w-4" /> Exporter
              </Button>

              <div className="flex items-center gap-1 border border-gray-200 rounded-lg p-1 bg-slate-50">
                <Button variant="ghost" size="sm" onClick={handlePrevious} className="h-8 w-8 p-0"><ChevronLeft className="h-4 w-4" /></Button>
                <Button variant="ghost" size="sm" onClick={handleToday} className="h-8 px-3 text-xs">Aujourd&apos;hui</Button>
                <Button variant="ghost" size="sm" onClick={handleNext} className="h-8 w-8 p-0"><ChevronRight className="h-4 w-4" /></Button>
              </div>

              <div className="flex items-center gap-1 border border-gray-200 rounded-lg p-1 bg-slate-50">
                {(['dayGridMonth', 'timeGridWeek', 'timeGridDay', 'listWeek'] as const).map((view) => (
                  <Button
                    key={view}
                    variant={calendarView === view ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => handleViewChange(view)} // Now 'view' is correctly typed
                    className="h-8 px-3 text-xs capitalize"
                  >
                    {view.includes('Month') ? 'Mois' : view.includes('Week') ? 'Semaine' : view.includes('Day') ? 'Jour' : 'Liste'}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-center gap-4 mb-4 pb-4 border-b border-gray-100">
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <div className="w-3 h-3 rounded bg-blue-600"></div> Cours Magistral
              <div className="w-3 h-3 rounded bg-green-600 ml-2"></div> TD
              <div className="w-3 h-3 rounded bg-purple-600 ml-2"></div> TP
            </div>
          </div>

          <div className="fullcalendar-wrapper">
            <FullCalendar
              ref={calendarRef}
              plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin, listPlugin]}
              initialView="timeGridWeek"
              locale={frLocale}
              headerToolbar={false}
              events={calendarEvents}
              height="auto"
              slotMinTime="07:00:00"
              slotMaxTime="20:00:00"
              allDaySlot={false}
              weekends={false}
              eventContent={(arg) => (
                <div className="p-1 overflow-hidden">
                  <div className="font-semibold text-[10px] leading-tight truncate">{arg.event.title}</div>
                  <div className="text-[9px] opacity-90 truncate">{arg.event.extendedProps.room}</div>
                </div>
              )}
            />
          </div>
        </CardContent>
      </Card>

      {/* The Viewer Modal */}
      <DialogStudentWeeklyTimetableModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        studentCode={studentCode}
        studentName={studentName}
        startDate={start}
        endDate={end}
      />
    </>
  );
};