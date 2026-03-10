// TEACHER LOGIN
export interface TeacherUser {
  user_code: string;
  user_name: string;
  first_name: string;
  last_name: string;
  email: string;
}
export interface TimesheetEntry {
  entry_code: string;
  timesheet_code: string;
  activity_code: string;
  activity_title: string;
  activity_details: string | null;
  entry_date: string; // ISO Date string (YYYY-MM-DD)
  start_time: string;  // ISO DateTime string
  end_time: string;    // ISO DateTime string
  duration_minutes: number;
  activity_type: 'LECTURE' | string; // Extended as needed
  notes: string | null;
  created_at: string;
  updated_at: string | null;
}
export interface TeacherTimesheet {
  timesheet_code: string;
  teacher_user_code: string;
  academic_year_code: string;
  week_number: number;
  status_code: string; 
  submitted_at: string | null;
  approved_by_user_code: string | null;
  approved_at: string | null;
  total_minutes: number;
  created_at: string;
  updated_at: string;
  // Flattened user fields
  user_first_name: string;
  user_last_name: string;
  user_email: string;
  user_name: string;
  // Nested Objects
  user: TeacherUser;
  entries: TimesheetEntry[];
}
export type TeacherTimesheetList = TeacherTimesheet[];




// ADMIN LOGIN
// GET TEACHER LIST
export interface TeacherUser {
  user_code: string;
  user_name: string;
  first_name: string;
  last_name: string;
  email: string;
}
export interface TimesheetEntry {
  entry_code: string;
  timesheet_code: string;
  activity_code: string;
  activity_title: string;
  activity_details: string | null;
  entry_date: string; // YYYY-MM-DD
  start_time: string; // ISO String
  end_time: string;   // ISO String
  duration_minutes: number;
  activity_type: string; // Adjust based on your types
  notes: string | null;
  created_at: string;
  updated_at: string | null;
}
export interface TeacherTimesheet {
  timesheet_code: string;
  teacher_user_code: string;
  academic_year_code: string;
  week_number: number;
  status_code:  string;
  submitted_at: string | null;
  approved_by_user_code: string | null;
  approved_at: string | null;
  total_minutes: number;
  created_at: string;
  updated_at: string;
  user_first_name: string;
  user_last_name: string;
  user_email: string;
  user_name: string;
  user: TeacherUser;
  entries: TimesheetEntry[];
}
// This is the interface for the specific body returned by your API
export interface TeacherTimesheetListData {
  items: TeacherTimesheet[];
}

// MODIFY ENTRIES
export interface IUpdateTimesheetEntry {
  entry_code: string;
  timesheet_code: string;
  activity_code: string;
  activity_title: string;
  activity_details: string | null;
  entry_date: string; 
  start_time: string; 
  end_time: string;   
  manual_duration_minutes?: number;
  duration_minutes: number;
  activity_type: string; 
  notes: string | null;
  created_at: string;
  updated_at: string | null;
}

//  GET DETAIL
export interface TeacherUserDetail {
  user_code: string;
  user_name: string;
  first_name: string;
  last_name: string;
  email: string;
}
export interface TimesheetEntryDetail {
  entry_code: string;
  timesheet_code: string;
  activity_code: string;
  activity_title: string;
  activity_details: string | null;
  entry_date: string; 
  start_time: string; 
  end_time: string;  
  duration_minutes: number;
  activity_type: string; 
  notes: string | null;
  created_at: string;
  updated_at: string | null;
}
export interface TeacherTimesheetDetail {
  timesheet_code: string;
  teacher_user_code: string;
  academic_year_code: string;
  week_number: number;
  status_code:  string;
  submitted_at: string | null;
  approved_by_user_code: string | null;
  approved_at: string | null;
  total_minutes: number;
  created_at: string;
  updated_at: string;
  user_first_name: string;
  user_last_name: string;
  user_email: string;
  user_name: string;
  user: TeacherUserDetail;
  entries: TimesheetEntryDetail[];
}
export interface TeacherTimesheetListDataDetail {
  items: TeacherTimesheetDetail[];
}