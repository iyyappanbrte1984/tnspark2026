export type SchoolType = 'Middle' | 'High' | 'Higher Secondary' | '';

export interface ProjectData {
  title: string;
  studentName: string;
  emisId: string;
  class: string;
  section: string;
  subject: string;
  digitalTool: string;
  executionSteps: string;
  projectLink: string;
  images: string[];
}

export interface TeacherInfo {
  name: string;
  school: string;
  udiseCode: string;
  schoolType: SchoolType;
  block: string;
  district: string;
  teacherEmisId?: string;
  teacherSubject?: string;
  schoolEmail?: string;
}

export interface ValidationResult {
  ok: boolean;
  message?: string;
  step?: number;
}

export interface SubmissionPayload {
  udiseCode: string;
  schoolName: string;
  schoolType: SchoolType;
  teacherName: string;
  teacherEmisId: string;
  teacherSubject: string;
  schoolEmail: string;
  block: string;
  district: string;
  zipFileName: string;
  submittedAt: unknown;
}

export interface SubmissionResult {
  ok: boolean;
  openEmail: boolean;
  message?: string;
  step?: number;
  mailtoUrl?: string;
  dbError?: string;
}