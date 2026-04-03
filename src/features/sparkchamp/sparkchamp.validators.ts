import type { TeacherInfo, ValidationResult, SchoolType } from './sparkchamp.types';

export const getRequiredClasses = (schoolType: SchoolType): string[] => {
  return schoolType === 'Middle' ? ['6', '7', '8'] : ['6', '7', '8', '9'];
};

export const validateTeacherInfo = (teacherInfo: TeacherInfo): ValidationResult => {
  if (!teacherInfo.udiseCode) {
    return {
      ok: false,
      message: 'Please select the UDISE code in Step 1.',
      step: 1
    };
  }

  if (!teacherInfo.school) {
    return {
      ok: false,
      message: 'School name is missing. Please reselect the UDISE code in Step 1.',
      step: 1
    };
  }

  if (!teacherInfo.name.trim()) {
    return {
      ok: false,
      message: 'Please enter teacher name in Step 1.',
      step: 1
    };
  }

  if (!teacherInfo.schoolType) {
    return {
      ok: false,
      message: 'School type is missing. Please reselect the school in Step 1.',
      step: 1
    };
  }

  return { ok: true };
};

export const validateZipReady = (uploadedZip: File | null): ValidationResult => {
  if (!uploadedZip) {
    return {
      ok: false,
      message: 'Please upload the generated ZIP folder first.',
      step: 3
    };
  }

  return { ok: true };
};

export const validateUploadedPdfs = (
  schoolType: SchoolType,
  uploadedPDFs: Record<string, File | null>
): ValidationResult => {
  const requiredClasses = getRequiredClasses(schoolType);
  const missing = requiredClasses.filter(classId => !uploadedPDFs[classId]);

  if (missing.length > 0) {
    return {
      ok: false,
      message: `Please upload PDFs for required classes (${requiredClasses.join(', ')}) before generating ZIP.`,
      step: 2
    };
  }

  return { ok: true };
};

export const getErrorMessage = (error: unknown): string => {
  if (error instanceof Error) return error.message;
  return String(error);
};