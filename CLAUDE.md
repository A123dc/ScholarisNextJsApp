# CLAUDE.md

This file provides comprehensive guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Scholaris is a comprehensive university management system built with Next.js 15, React 19, and TypeScript. It manages students, teachers, courses, attendance, grades, planning/scheduling, recruitment, financial operations, and administrative tasks for educational institutions.

**Scale**: 430+ TypeScript/TSX files, 82+ page routes, 17 server action modules, 14 feature-specific hook modules.

**Tech Stack**:
- **Framework**: Next.js 15.5.3 with App Router
- **UI**: React 19, Radix UI primitives (shadcn/ui), Tailwind CSS 4
- **State**: Zustand 5.0.8 with persistence, TanStack Query
- **Forms**: react-hook-form 7.62.0, Zod validation
- **Auth**: jose 6.0.13 (JWT sessions)
- **HTTP**: axios 1.11.0
- **Calendar**: FullCalendar
- **Charts**: ApexCharts, Recharts
- **Dates**: date-fns 4.1.0
- **Files**: react-dropzone, xlsx, @react-pdf/renderer

## Development Commands

```bash
# Development
npm run dev          # Start development server (http://localhost:3000)

# Build & Production
npm run build        # Build for production
npm run start        # Start production server

# Code Quality
npm run lint         # Run ESLint
```

## Project Structure

### Directory Organization

```
src/
├── actions/              # Server actions (17 modules) - Backend API communication
├── app/                  # Next.js App Router pages (82 routes)
│   ├── (auth)/          # Authentication pages (login, signup, admission request)
│   ├── (admin)/         # Protected dashboards (admin, teacher, student)
│   └── (website)/       # Public website pages (homepage, about, contacts, etc.)
├── components/          # React components (organized by type and feature)
│   ├── ui/             # Shadcn/ui primitives (52+ components)
│   ├── features/       # Feature-specific components (18 feature modules)
│   ├── layout/         # Layout components (AppHeader, AppSidebar, PageHeader, ContentLayout)
│   ├── form/           # Form inputs (date-picker, select, checkbox, etc.)
│   ├── tables/         # Table components (ResponsiveTable, Pagination)
│   ├── cards/          # Reusable cards (StatCard, MaquetteCard)
│   ├── modal/          # Specialized modals
│   ├── charts/         # Chart components (bar, line)
│   └── website/        # Public website components
├── context/            # React Context providers (Sidebar, Theme, Bar)
├── hooks/              # Custom React hooks
│   ├── feature/        # Feature-specific hooks (14 feature modules)
│   └── [general hooks] # Shared hooks (useModal, useGoBack, useMediaQuery, etc.)
├── layout/             # Layout utilities (AcademicYearChangeHandler, etc.)
├── lib/                # Utility functions and session management
├── store/              # Zustand global state stores (6 stores)
└── types/              # TypeScript type definitions (19 domain files)
```

### Component Organization Details

**src/components/features/** - Feature-specific components organized by domain:
- `admin-students/` - Admin student management (modals, skeletons)
- `attendee/` - Attendance cards
- `classroom/` - Classroom management modals
- `cours/` - Course cards, teacher course planning, session tabs
- `exam-planning/` - Exam calendar and modals
- `feedback-system/` - Feedback management modals
- `financial/` - Financial operations
- `grade-management/` - Grade entry and management
- `grades/` - Grade viewing (skeletons)
- `payment/` - Payment cards
- `planification/` - Course planning calendar and session modals
- `programs/` - Program management (modals, tables)
- `student-feedback/` - Student feedback submission
- `student-my-absences/` - Student absence justification (modals, skeletons)
- `students/` - Student management modals
- `teachers/` - Teacher management (modals, skeletons)
- `users/` - User management modals

**src/components/ui/** - Shadcn/ui components (52+ components):
- Primitives: Dialog, Button, Card, Table, Input, Select, Checkbox, Tabs, Badge, Avatar, etc.
- Custom: DateTimePicker, Combobox, showToast, ToastProvider, ResponsiveTable

## Architecture & Core Patterns

### Route Groups & Authentication

The application uses Next.js App Router with route groups for access control:

#### **(auth)/** - Authentication Pages
- `/signin` - Login page
- `/signin/admission-request` - Admission request form

#### **(admin)/dashboard/** - Protected Dashboard Routes

**Three Role-Based Dashboards:**

1. **Admin Dashboard** (`/dashboard/admin/`) - 43+ routes
   - **Academic**: academic-years, programs, planification, exam-planning, exam-config
   - **Students**: students, enrollment, annual-enrollment, student-details
   - **Teaching**: cours, course-assignment, teachers, teacher-hours
   - **Attendance**: absences, my-absences
   - **Evaluation**: evaluation, grade-management
   - **Resources**: classroom, areas, ressources-management
   - **Internships**: internship-configuration, internship-planification, internship-evaluation
   - **Financial**: payment-setup, payment-management
   - **Feedback**: feedback, feedback-system
   - **Recruitment**: recrutement, vacancy
   - **System**: users, user-management, role-management, requests, files, overview

2. **Teacher Dashboard** (`/dashboard/teacher/`) - 7 routes
   - cours, cours/[sessionId], grade-management, hours, vacancy

3. **Student Dashboard** (`/dashboard/student/`) - 11 routes
   - documents, feedback, grades, internship, messages, my-absences, profile, requests, schedule

#### **(website)/** - Public Website Routes
- Homepage, about, actualites, admissions, admission-request, contacts, faq, formations, recrutement

**Session Management**: Uses `jose` library for JWT-based sessions with HTTP-only cookies. Session verification happens in server actions via `verifySession()` from `src/lib/session.ts`.

**Access Control**:
- Middleware-based route protection
- Role-based access control (RBAC)
- Roles: ADMIN_SUPER, ADMIN_ACADEMIC, FINANCE, TEACHER, STUDENT
- Permission management via `src/actions/roleandpermision/`

### Server Actions Pattern

All API interactions use Next.js Server Actions (not REST endpoints):

- **Location**: `src/actions/` directory (17 action modules)
- **Pattern**: Each action calls backend microservices using axios
- **Auth**: Every action calls `verifySession()` to get the user's access token
- **Error Handling**: Centralized via `actionErrorHandler()` in `src/actions/errorManagement.ts`
- **Response Format**: `{ code: 'success' | error_code, data?: any, error?: string }`

**Server Action Modules**:
1. `authAction.ts` - Authentication (login, signup, session)
2. `studentAction.ts` - Student applications and management
3. `teacherActions.ts` - Teacher management
4. `coursAction.ts` - Course/session management
5. `planificationAction.ts` - Scheduling and academic years
6. `attendeesAction.ts` - Attendance and absences
7. `gradesAction.ts` - Grade management
8. `examAction.ts` - Exam configuration and planning
9. `programsAction.ts` - Programs, curriculums, UEs
10. `classroomAction.ts` - Classroom/resource management
11. `userAction.ts` - User management
12. `feedbackAction.ts` - Feedback system
13. `financialAction.ts` - Payment and financial operations
14. `studentMyAbsencesAction.ts` - Student absence justifications
15. `requestSubmissionActions.ts` - Request submissions
16. `utilitiesActions.ts` - Utility functions (config, locations)
17. `dashboardAction.ts` - Dashboard data (including `directorDataFromManagementDashboard`)
18. `roleandpermision/` - Roles, role assignment, route permissions

**Standard Pattern**:
```typescript
export async function actionName(params) {
  try {
    const session = await verifySession();
    const token = session.accessToken;
    const response = await axios.method(
      `${process.env.SERVICE_ENDPOINT}/api/endpoint`,
      data,
      { headers: { Authorization: `Bearer ${token}` }}
    );
    return { code: "success", error: null, data: response.data };
  } catch (error: unknown) {
    return actionErrorHandler(error);
  }
}
```

### State Management with Zustand

Global state is managed with Zustand stores in `src/store/`:

1. **`useAuthStore.ts` (useUserStore)**
   - User session and authentication
   - User detailed info
   - Hydration state
   - **Persist**: localStorage

2. **`useAcademicYearStore.ts`** ⚠️ CRITICAL
   - Academic years list
   - **Selected academic year (critical for filtering most data queries)**
   - `getCurrentAcademicYear()` returns year with `status_code === "IN_PROGRESS"`
   - Loading/error states
   - **Persist**: localStorage

3. **`programStore.ts` (useFactorizedProgramStore)**
   - Factorized programs with curriculums
   - Program hierarchy (Program → Curriculums)
   - `fetchPrograms()` groups curriculums by program
   - **Persist**: localStorage

4. **`useTeacherStore.ts`**
   - Teacher list
   - Fetch and refresh operations

5. **`useClassroomStore.ts`**
   - Classrooms/resources list
   - Fetch and refresh operations

6. **`studentStore.ts`**
   - Student data management

**Store Pattern**:
- All use `zustand` with `persist` middleware
- Standard actions: `fetch[Entity]`, `set[Entity]`, `update[Entity]`, `reset[Entity]`
- Loading/error state management
- Toast notifications for errors
- localStorage persistence for most stores

**Key Pattern**: Many features use `selectedAcademicYear` from `useAcademicYearStore` to filter data. Always use `getCurrentAcademicYear()` when you need the current academic year context.

### Custom Hooks for Feature Data

Complex features use custom hooks to centralize data management:

- **Location**: `src/hooks/feature/{feature-name}/`
- **Purpose**: Encapsulate data fetching, state management, loading/error states
- **Pattern**: Return `{ data, loading, error, actions }`
- **Example**: `useAbsenceData` (see `src/hooks/feature/attendance/useAbsenceData.ts`)

**Feature-Specific Hooks** (src/hooks/feature/):
1. **attendance/** - `useAbsenceData.ts`, `useAbsenceManagement.ts`
2. **classroom/** - `useClassroomData.ts`
3. **cours/** - `useCoursData.ts`, `useTeacherCoursData.ts`
4. **exam/** - `useEvaluationData.ts`
5. **feedback/** - `useFeedbackAnswer.ts`, `useFeedbackCampaigns.ts`, `useFeedbackForms.ts`
6. **financial/** - `useFinancialData.ts`
7. **grades/** - `useGradesData.ts`
8. **planifincation/** (note typo) - `useAcademicYearSchedules.ts`, `useAcademicYears.ts`, `useEvaluations.ts`
9. **programs/** - `useProgramData.ts`
10. **student-my-absences/** - `useStudentMyAbsenceData.ts`
11. **students/** - `useEnrollmentHistory.ts`, `useStudentDetailsData.ts`
12. **teachers/** - `useTeacherData.ts`
13. **users/** - `usePermissionData.ts`, `useUserData.ts`
14. **websitepage/** - `useContactsForm.ts`, `useFaq.ts`

**General Hooks** (src/hooks/):
- `use-mobile.ts` - Mobile detection
- `use-media-query.ts` - Media query hook
- `useModal.ts` - Modal state management
- `useGoBack.ts` - Navigation helper
- `useInitConfigs.ts` - App initialization
- `useAdmissionForm.ts` - Admission form logic

When building new features with complex state, create a custom hook following this pattern.

### Type System

TypeScript types are organized by domain in `src/types/` (19 type files):

1. **`authTypes.ts`** - Session, authentication, user payload
2. **`planificationType.ts`** - Sessions, schedules, academic years, sequences, validation rules
3. **`programTypes.ts`** - Programs, curriculums, semesters, domains, modules, UEs
4. **`absenceTypes.ts`** - Absences, justifications, statuses
5. **`gradeTypes.ts`** - Grades, evaluations, score entries
6. **`courseType.ts`** - Course definitions
7. **`teacherTypes.ts`** - Teacher data structures
8. **`studentmyabsencesTypes.ts`** - Student absence justifications
9. **`userType.ts`** - User management types
10. **`classroomType.ts`** - Classroom/resource types
11. **`examTypes.ts`** - Exam configuration and planning
12. **`feedbackTypes.ts`** - Feedback system types
13. **`financialTypes.ts`** - Payment and financial types
14. **`requestSubmissionTypes.ts`** - Request submission types
15. **`utilitiesTypes.ts`** - Utility types (locations, configs)
16. **`dashboardType.ts`** - Dashboard data types
17. **`uiTypes.ts`** - UI component types
18. **`staff.ts` / `staffType.ts`** - Staff management types

**Type Naming Conventions**:
- Interfaces: `I[Action][Entity]` (e.g., `ICreateSession`, `IGetStudentAbsence`)
- Actions: `Create`, `Update`, `Get`, `Delete`
- Enums/Types: PascalCase (e.g., `JustificationStatus`, `VerdictCode`)

**Important Interfaces**:
- `IGetSchedule` - Session/schedule data with teacher and resource info
- `ICreateSession` - Creating course sessions (requires `academic_year_code`, `curriculum_code`)
- `IGetAbsencesListRequest` - Querying absences ⚠️ (note the typo: `curriculumn_code`)
- `IGetAcademicYears` - Academic year data
- `IFactorizedProgram` - Program with grouped curriculums
- `IGetUECurriculum` - Teaching units for curriculum

### Forms & Validation

Forms use `react-hook-form` with these patterns:

- `useForm<Type>()` with TypeScript interfaces for type safety
- `Controller` for complex UI components (Select, DatePicker, Combobox, etc.)
- `useWatch()` to react to field changes
- `setValue()` for programmatic updates
- **Validation**: Zod schemas (implied by dependency)
- **Date Handling**: Store as ISO strings (`YYYY-MM-DDTHH:mm:ss`), append `Z` when sending to backend

**Standard Pattern**:
```typescript
const { register, handleSubmit, control, watch, setValue, setError, formState: { errors } } = useForm<IFormType>();

<Controller
  name="field_name"
  control={control}
  render={({ field }) => (
    <Select {...field} onValueChange={field.onChange} />
  )}
/>
```

**Common Pattern - Date Synchronization**:
When the start date changes, automatically update the end date to match (keeping the time):
```typescript
const startTime = useWatch({ control, name: 'start_time' });
const endTime = useWatch({ control, name: 'end_time' });

useEffect(() => {
  if (startTime) {
    const [startDate] = startTime.split('T');
    if (endTime) {
      const [, endTimeOnly] = endTime.split('T');
      setValue('end_time', `${startDate}T${endTimeOnly}`, { shouldValidate: false });
    }
  }
}, [startTime, setValue]);
```

**Pre-filling Edit Forms**:
```typescript
useEffect(() => {
  if (open && eventData) {
    setValue('field1', eventData.extendedProps.field1);
    setValue('field2', eventData.extendedProps.field2);
    // Load dependent data based on selections
    if (eventData.extendedProps.curriculum_code) {
      loadUEsForCurriculum(eventData.extendedProps.curriculum_code);
    }
  }
}, [open, eventData]);
```

### Modal Dialogs

Dialogs use Radix UI Dialog primitives with consistent patterns:

**Naming Convention**:
- `DialogCreate[Entity]` - For creating new records
- `DialogUpdate[Entity]` - For editing existing records
- `Dialog[Entity]Details` - For viewing details

**Standard Pattern**:
```typescript
interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave?: () => void;
  eventData?: any; // For update dialogs
}

export function DialogCreateEntity({ open, onOpenChange, onSave }: DialogProps) {
  const { control, handleSubmit, reset, setValue } = useForm<IFormType>();

  useEffect(() => {
    if (!open) {
      reset(); // Reset form when dialog closes
    }
  }, [open, reset]);

  const onSubmit = async (data: IFormType) => {
    // Process and send data
    const result = await createEntity(data);
    if (result.code === "success") {
      showToast({ variant: "success-solid", message: "Success!" });
      onOpenChange(false);
      onSave?.();
    } else {
      showToast({ variant: "error-solid", message: result.error });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create Entity</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)}>
          {/* Form fields */}
        </form>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button type="submit">Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
```

**Key Patterns**:
- Pre-fill from `extendedProps` or data objects when opening edit modals
- Use `disabled` prop with `bg-muted` class for read-only fields
- Reset form on close
- Load dependent data (UEs, schedules) based on selected values
- Extract codes from `extendedProps`, not display names

### FullCalendar Integration

Course planning uses FullCalendar with custom event mapping:

**Pattern**:
- Convert backend data via `convertIntoFullCalendarFormat()`
- Store extra data in `extendedProps`:
  - `curriculum_code`, `course_unit_code`, `schedule_code`, `session_code`
  - `teacher_code`, `classroom_code`
  - All necessary IDs and codes for updates
- Display names are mapped separately (classroom names, teacher names) from the codes
- Curriculum code is passed from page filters into calendar events for context

**Event Click Handler**:
```typescript
const handleEventClick = (info: EventClickArg) => {
  const { extendedProps } = info.event;
  // Use extendedProps for updates, not display values
  setSelectedEvent(info.event);
  setOpenUpdateDialog(true);
};
```

**Important**:
- Always store codes in `extendedProps`, not just display names
- Map display names separately for rendering
- Pass curriculum context from page-level filters

## Key Business Logic

### Academic Years & Filtering ⚠️ CRITICAL

Almost all data queries require an academic year context:
- Use `useAcademicYearStore.getCurrentAcademicYear()` to get current year (status_code === "IN_PROGRESS")
- Use `useAcademicYearStore.selectedAcademicYear` for user-selected year
- Filter schedules, grades, enrollments, sessions by `academic_year_code`
- The academic year selector in the UI sets the global filter context
- Academic year changes trigger data refetching in many components

**Academic Year States**:
- `PLANNED` - Future academic year
- `IN_PROGRESS` - Current active year
- `COMPLETED` - Past academic year

### Programs, Curriculums, and UEs

**Hierarchical Structure**:
```
Program
  └── Curriculum (Filière)
      └── Sequences (Semestres)
          └── Domains (Domaines)
              └── Modules
                  └── Course Units (UEs - Unités d'Enseignement)
                      └── Sessions (Scheduled teaching events)
```

**Key Concepts**:
- **Program**: Top-level academic program (e.g., "Licence en Informatique")
- **Curriculum**: Specialization within a program (e.g., "Génie Logiciel")
- **Sequence**: Semester or term within curriculum
- **Domain**: Subject area grouping
- **Module**: Group of related course units
- **UE (Unité d'Enseignement)**: Individual course/subject
- **Session**: Scheduled teaching event for a UE

**Key Functions**:
- `getListAcademicYearsSchedulesForCurriculum()` - Get schedules/sequences for a curriculum
- `getUEListPerCurriculum()` - Get teaching units for a curriculum
- `fetchPrograms()` in store - Groups curriculums by program into factorized structure

### Attendance & Absences

**Absence Recording Flow**:
1. Teacher marks students absent in a session via `recordAbsences()`
2. Absences are recorded with session, student, and date/time info
3. Students can view their absences and submit justifications

**Justification Submission Flow**:
1. Student submits justification with documents via `submitJustification()`
2. Status: `NOT_SUBMITTED` → `PENDING_REVIEW`
3. Teacher/admin reviews via `reviewJustification(status, justification_code, reason)`
4. Status: `PENDING_REVIEW` → `APPROVED` | `REJECTED`

**Key Statuses**:
- `NOT_SUBMITTED` - No justification submitted
- `PENDING_REVIEW` - Awaiting review
- `APPROVED` - Justification accepted
- `REJECTED` - Justification denied

**Components**:
- `useAbsenceData` hook - Comprehensive absence management
- Admin: `/dashboard/admin/absences/[curriculumId]` - Absence management by curriculum
- Student: `/dashboard/student/my-absences` - View and justify absences

### Grade Management

**Grade Entry Flow**:
1. Admin configures evaluations for curriculum
2. Teachers enter grades via grade management interface
3. Grades recorded for sequential and final exams
4. Jury deliberation assigns verdicts and mentions
5. Grades published to students

**Key Concepts**:
- **Evaluation Types**: Sequential exams, Final exams
- **Verdicts**: PASS, FAIL, DEFERRED
- **Mentions**: EXCELLENT, GOOD, FAIR, PASSABLE
- **Jury Deliberation**: Final decision on student progression

### Exam Planning

- Exam calendar management for scheduling evaluations
- Evaluation configuration per curriculum
- Schedule assignments with classrooms and times
- Components in `src/components/features/exam-planning/`

## UI Components & Styling

### Component Library

Uses shadcn/ui (Radix UI primitives) with Tailwind CSS:
- **Primitives** in `src/components/ui/`: Dialog, Button, Card, Table, Input, Select, etc.
- **Custom components**: DateTimePicker, Combobox, ResponsiveTable
- **Toast system**: `showToast()` from `src/components/ui/showToast`
- **Layout**: PageHeader, ContentLayout, AppHeader, AppSidebar

### Styling Conventions

- **Tailwind utility classes** with semantic color system
- **Status colors**: `bg-green-*` (success), `bg-red-*` (error), `bg-blue-*` (info), `bg-yellow-*` (warning)
- **Muted backgrounds**: `bg-muted` for disabled/read-only fields
- **Dark mode**: Supported via theme toggle
- **French locale**: Use `date-fns` with proper formatting for dates
- **Responsive**: Mobile-first design with responsive breakpoints

### Toast Notifications

**Usage**:
```typescript
import { showToast } from "@/components/ui/showToast";

showToast({
  variant: "success-solid" | "error-solid" | "info-solid" | "warning-solid" | "default-solid",
  message: "Main message",
  description: "Optional details",
  position: "top-center" | "top-right" | "bottom-center" | "bottom-right"
});
```

**Variants**:
- `success` / `success-solid` - Green, for successful operations
- `error` / `error-solid` - Red, for errors
- `info` / `info-solid` - Blue, for information
- `warning` / `warning-solid` - Yellow, for warnings
- `default` / `default-solid` - Neutral

### Layout Components

1. **`PageHeader`** - Consistent page title and description
   - Props: `title`, `description`, `Icon`, `backUrl`, `status`, `children` (for actions)
   - Usage: At top of each page for consistent headers

2. **`ContentLayout`** - Card-based content sections with optional icons
   - Props: `title`, `icon`, `description`, `actions`, `children`
   - Usage: Wrap page content for consistent card-based sections

3. **`AppHeader`** - Main application header
   - Academic year selector
   - Theme toggle
   - User menu

4. **`AppSidebar`** - Navigation sidebar
   - Role-based menu items
   - Expand/collapse functionality
   - Active route highlighting

### Table Component Pattern

**ResponsiveTable** - Custom table component with extensive features:

```typescript
<ResponsiveTable
  columns={columns}  // Column definitions with accessors, headers, priority
  data={data}        // Array of data objects
  searchKey={["field1", "field2"]}  // Single string or array for search
  paginate={{
    pageSize: 10,
    currentPage: 1,
    onPageChange: (page) => {}
  }}
  filters={[
    {
      key: "status",
      label: "Status",
      options: [
        { label: "Active", value: "ACTIVE" },
        { label: "Inactive", value: "INACTIVE" }
      ]
    }
  ]}
  onRowClick={(row) => {}}  // Optional row click handler
  isLoading={loading}       // Show skeletons when loading
/>
```

**Features**:
- Search across single or multiple fields
- Filter dropdowns with multiple filter types
- Pagination with page size options
- Mobile-responsive (cards on mobile, table on desktop)
- Skeleton loading states
- Empty state with icons
- Row click handlers
- Priority-based column display (hide low-priority columns on mobile)

**Column Definition**:
```typescript
const columns = [
  {
    accessorKey: "field_name",
    header: "Display Name",
    priority: 1, // 1 = always show, 2 = hide on mobile, 3 = hide on tablet
    cell: (row) => <CustomCell data={row.field_name} />
  }
];
```

### Card Components

**StatCard** - Statistics display card:
```typescript
<StatCard
  title="Total Students"
  value="1,234"
  icon={<UsersIcon />}
  trend="+12%"
  trendDirection="up"
/>
```

**Standard Card Pattern**:
```typescript
<Card>
  <CardHeader>
    <CardTitle>Title</CardTitle>
    <CardDescription>Description</CardDescription>
  </CardHeader>
  <CardContent>
    {/* Main content */}
  </CardContent>
  <CardFooter>
    {/* Optional footer actions */}
  </CardFooter>
</Card>
```

## Naming Conventions

### File Naming
- **Pages**: `page.tsx` (Next.js convention)
- **Layouts**: `layout.tsx` (Next.js convention)
- **UI primitives**: lowercase-with-dashes (e.g., `dialog.tsx`, `button.tsx`)
- **Feature components**: PascalCase (e.g., `DialogCreateSession.tsx`)
- **Dialogs**: `Dialog[Action][Entity].tsx`
- **Skeletons**: `[Entity]TabSkeleton.tsx` or `Skeleton[Feature]Section.tsx`
- **Tabs**: `[Entity]Tab.tsx`
- **Hooks**: `use[Name].ts` or `use[Entity]Data.ts`
- **Actions**: `[entity]Action.ts` or `[entity]Actions.ts`
- **Stores**: `use[Entity]Store.ts` or `[entity]Store.ts`
- **Types**: `[domain]Types.ts` or `[domain]Type.ts`

### Component Naming
- React components: **PascalCase**
- Dialog/Modal: `Dialog[Action][Entity]`
  - Examples: `DialogCreateSession`, `DialogUpdateTeacher`, `DialogCampaignDetails`
- Card components: `[Entity]Card`
- Tab components: `[Entity]Tab`
- Skeleton: `[Entity]Skeleton` or `Skeleton[Entity]`

### Function Naming
- **Server actions**: camelCase verbs (e.g., `getStudents`, `createSession`, `updateEnrollment`)
- **Event handlers**: `handle[Action]` (e.g., `handleSubmit`, `handleReviewJustification`)
- **Fetch functions**: `fetch[Entity]` or `load[Entity]`
- **Store actions**: `set[Entity]`, `update[Entity]`, `reset[Entity]`, `add[Entity]`

### Variable Naming
- **React hooks**: camelCase (e.g., `const [isLoading, setIsLoading] = useState()`)
- **Constants**: camelCase or UPPER_SNAKE_CASE for true constants
- **Props**: camelCase with TypeScript interfaces

### Type/Interface Naming
- **Interfaces**: `I[Action][Entity]` (e.g., `ICreateSession`, `IGetStudentAbsence`)
- **Types**: PascalCase (e.g., `JustificationStatus`, `ToastVariant`)
- **Enums**: PascalCase values (e.g., `PENDING_REVIEW`, `APPROVED`, `IN_PROGRESS`)
- **Props**: `[ComponentName]Props`

## Environment Variables

Required environment variables for backend microservices:

```bash
# Authentication
AUTH_SECRET                    # JWT secret for session encryption

# Microservice Endpoints
STUDENT_WORKER_ENDPOINT       # Student service
TIMETABLE_WORKER_ENDPOINT     # Scheduling service
ATTENDACE_WORKER_ENDPOINT     # Attendance service ⚠️ (note typo in var name)
APPLICATION_WORKER_ENDPOINT   # Application service
# ... additional service endpoints as needed
```

**Note**: The environment variable `ATTENDACE_WORKER_ENDPOINT` has a typo (missing 'N') - this is intentional and matches the backend configuration.

## Common Pitfalls & Solutions

### Form Date Handling
- **Always validate** end date/time >= start date/time before submission
- Use `setValue(..., { shouldValidate: false })` to prevent validation loops during synchronization
- **Append 'Z'** to ISO strings when sending to backend for timezone consistency
- Use date synchronization pattern to keep start/end dates on same day
- Store dates as ISO strings: `YYYY-MM-DDTHH:mm:ss`

### Pre-filling Edit Forms
- Use `useEffect` with `open` dependency to load data when modal opens
- **Extract codes from `extendedProps`**, not display names
- Load dependent data (UEs, schedules) based on selected curriculum
- Reset form when modal closes
- Handle loading states while fetching dependent data

### Calendar Events
- **Store all necessary codes in `extendedProps`**, not just display names
- Map display names separately for rendering
- Pass curriculum context from page-level filters
- Include: `curriculum_code`, `course_unit_code`, `schedule_code`, `session_code`, `teacher_code`, `classroom_code`
- Use `convertIntoFullCalendarFormat()` for consistent mapping

### Server Action Errors
- Always use `actionErrorHandler()` for consistent error formatting
- **Check `result.code === 'success'`** before accessing `result.data`
- Display errors via `showToast({ variant: 'error-solid', ... })`
- Handle loading states during async operations
- Validate data before sending to backend

### Academic Year Context
- **Never forget to filter by academic year** for schedules, grades, enrollments
- Use `useAcademicYearStore.getCurrentAcademicYear()` for current year
- Use `useAcademicYearStore.selectedAcademicYear` for user-selected year
- Refetch data when academic year changes
- Include academic year in all session/schedule creation

### Type Safety
- Some backend interfaces have typos (e.g., `curriculumn_code` instead of `curriculum_code`)
- Match the backend interface exactly, even if it has typos
- Use TypeScript interfaces from `src/types/` - don't create new ones unnecessarily

## Feature-Specific Patterns

### Attendance Management
- Custom hook: `useAbsenceData` - Encapsulates schedules, absences, justifications, review
- Load schedules for curriculum first
- Record absences per session
- Handle justification workflow with status transitions
- Upload documents with justifications

### Grade Management
- Use `GradeEntryInterface` component for teacher grade entry
- Sequential and final exam grades tracked separately
- Jury deliberation assigns verdicts and mentions
- Publication workflow controls student visibility

### Course Planning
- FullCalendar integration with `CalendarPlanification` component
- Session creation with recurrence support (daily, weekly patterns)
- Teacher and classroom assignment validation
- Curriculum context required for all sessions
- Update sessions via `DialogUpdateSession` with pre-filled data

### Student Enrollment
- Initial enrollment: Application → Enrollment → Annual enrollment
- Annual enrollment: Renew each academic year
- Enrollment history tracking per student
- Curriculum assignment during enrollment

## Testing & Debugging

- **Console logs are acceptable** during development (many exist in codebase)
- Use `console.log` to debug server action responses
- Check browser **Network tab** for axios calls to backend services
- Use React DevTools for component state inspection
- Check Zustand store state in browser console

## Code Style

- Use **TypeScript strict mode**
- Prefer **functional components with hooks**
- Use **`const`** for components and functions
- Disable ESLint rules when necessary with `/* eslint-disable */` comments
- **French language** for UI text and comments (this is a francophone system)
- Use TypeScript interfaces for all component props
- Prefer named exports over default exports for components

## Performance Optimization

- Use **`useMemo`** for expensive computations (curriculum lists, table columns, filtered data)
- Use **`useCallback`** for functions passed to child components
- **Avoid re-fetching** data unnecessarily - leverage custom hooks for caching
- **Only load data when modals/dialogs open** (check `open` dependency)
- Use skeleton components during loading states
- Implement pagination for large data sets
- Use Zustand persist for frequently accessed data (academic years, programs, teachers)

## Key Architecture Decisions

1. **No REST API routes** - All backend communication via Server Actions
2. **Microservice backend** - Multiple service endpoints for different domains
3. **JWT sessions** - HTTP-only cookies with jose library
4. **Zustand over Context** - Global state management with persistence
5. **Custom hooks for features** - Encapsulate complex data management
6. **FullCalendar** - Course planning and exam scheduling
7. **Radix UI primitives** - Accessible, customizable components
8. **Tailwind CSS** - Utility-first styling with dark mode support
9. **Academic year context** - Global filter for most data queries
10. **Role-based dashboards** - Separate UIs for admin, teacher, student

## Common Development Workflows

### Adding a New Feature
1. Create types in `src/types/[feature]Types.ts`
2. Add server actions in `src/actions/[feature]Action.ts`
3. Create feature hook in `src/hooks/feature/[feature]/use[Feature]Data.ts`
4. Build UI components in `src/components/features/[feature]/`
5. Create page route in `src/app/(admin)/dashboard/[role]/[feature]/page.tsx`
6. Add navigation item in sidebar configuration

### Creating a New Dialog
1. Define props interface with `open`, `onOpenChange`, `onSave`, optional `data`
2. Use `useForm` with type-safe interface
3. Implement `useEffect` to pre-fill form when `open` changes (for updates)
4. Reset form when dialog closes
5. Use `Controller` for complex inputs
6. Handle loading states during submission
7. Show success/error toasts
8. Call `onSave()` and close dialog on success

### Adding Server Actions
1. Import `verifySession` and `actionErrorHandler`
2. Follow standard pattern: try-catch with `verifySession()` → axios call → return
3. Use environment variables for endpoints
4. Add `Authorization: Bearer ${token}` header
5. Return `{ code: "success", error: null, data }` format
6. Handle errors via `actionErrorHandler(error)`

### Working with Academic Years
1. Always check if academic year context is required
2. Get current year via `useAcademicYearStore.getCurrentAcademicYear()`
3. Filter queries by `academic_year_code`
4. Refetch data when academic year changes (use `useEffect` with dependency)
5. Include academic year selector in UI when relevant

---

**Document Version**: 2.0
**Last Updated**: 2025-12-15
**Project Scale**: 430+ files, 82 routes, 17 action modules, 19 type files, 14 feature hook modules
