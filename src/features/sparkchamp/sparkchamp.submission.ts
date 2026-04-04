import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebase';
import type {
  TeacherInfo,
  SubmissionPayload,
  SubmissionResult,
} from './sparkchamp.types';
import {
  validateTeacherInfo,
  validateZipReady,
  getErrorMessage,
} from './sparkchamp.validators';

const SUBMISSION_COLLECTION = 'submissions';
const RECIPIENT_EMAIL = 'dietslmtnspark@gmail.com';

export const buildSubmissionPayload = (
  teacherInfo: TeacherInfo,
  uploadedZip: File | null
): SubmissionPayload => {
  return {
    udiseCode: teacherInfo.udiseCode,
    schoolName: teacherInfo.school,
    schoolType: teacherInfo.schoolType,
    teacherName: teacherInfo.name.trim(),
    teacherEmisId: teacherInfo.teacherEmisId || '',
    teacherSubject: teacherInfo.teacherSubject || '',
    schoolEmail: teacherInfo.schoolEmail || '',
    block: teacherInfo.block,
    district: teacherInfo.district,
    zipFileName: uploadedZip?.name || '',
    submittedAt: serverTimestamp(),
  };
};

export const buildMailtoUrl = (
  teacherInfo: TeacherInfo,
  uploadedZip: File | null
): string => {
  const classesMentioned =
    teacherInfo.schoolType === 'Middle' ? '6, 7, and 8' : '6, 7, 8, and 9';

  const subject = `SPARKCHAMP Projects Submission - ${teacherInfo.udiseCode} - ${teacherInfo.school}`;

  const body = `Respected Sir/Madam,

I am submitting the SPARKCHAMP projects for classes ${classesMentioned} from ${teacherInfo.school} (UDISE: ${teacherInfo.udiseCode}).

Teacher Name: ${teacherInfo.name.trim()}
Block: ${teacherInfo.block}
District: ${teacherInfo.district}
ZIP File: ${uploadedZip?.name || 'Attached manually'}

Please find the attached ZIP folder containing the project reports.

Regards,
${teacherInfo.name.trim()}`;

  return `mailto:${RECIPIENT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};

export const recordSubmissionSafely = async (
  teacherInfo: TeacherInfo,
  uploadedZip: File | null
): Promise<{ ok: boolean; error?: string }> => {
  try {
    const payload = buildSubmissionPayload(teacherInfo, uploadedZip);
    await addDoc(collection(db, SUBMISSION_COLLECTION), payload);
    return { ok: true };
  } catch (error) {
    console.error('Submission record failed:', error);
    return {
      ok: false,
      error: getErrorMessage(error),
    };
  }
};

export const submitSparkChamp = async (
  teacherInfo: TeacherInfo,
  uploadedZip: File | null
): Promise<SubmissionResult> => {
  const teacherValidation = validateTeacherInfo(teacherInfo);
  if (!teacherValidation.ok) {
    return {
      ok: false,
      openEmail: false,
      message: teacherValidation.message,
      step: teacherValidation.step,
    };
  }

  const zipValidation = validateZipReady(uploadedZip);
  if (!zipValidation.ok) {
    return {
      ok: false,
      openEmail: false,
      message: zipValidation.message,
      step: zipValidation.step,
    };
  }

  const dbResult = await recordSubmissionSafely(teacherInfo, uploadedZip);
  const mailtoUrl = buildMailtoUrl(teacherInfo, uploadedZip);

  if (!dbResult.ok) {
    return {
      ok: false,
      openEmail: true,
      mailtoUrl,
      message: `Mail app opened, but database record was not saved. Reason: ${dbResult.error || 'Unknown error'}`,
      dbError: dbResult.error,
    };
  }

  return {
    ok: true,
    openEmail: true,
    mailtoUrl,
  };
};