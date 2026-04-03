import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Upload,
  Download,
  X,
  Zap,
  Send,
  Archive,
  CheckCircle2,
  FileCheck,
  Mail
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { SCHOOLS } from '../constants';
import { db, collection, addDoc, serverTimestamp } from '../firebase';

import type { ProjectData } from '../features/sparkchamp/sparkchamp.types';
import {
  validateUploadedPdfs,
  getRequiredClasses,
  getErrorMessage
} from '../features/sparkchamp/sparkchamp.validators';

const initialProjectData = (className: string): ProjectData => ({
  title: '',
  studentName: '',
  emisId: '',
  class: className,
  section: '',
  subject: '',
  digitalTool: '',
  executionSteps: '',
  projectLink: '',
  images: [],
});

const DIGITAL_TOOLS = [
  'Perchance AI',
  'Blockly Games',
  'Luvvoice',
  'Turtle Art',
  'LibreOffice Calc',
  'Scratch',
  'Fliki',
  'EduBlocks (Python)',
  'Google Translate'
];

export const SparkChampSection = () => {
  const [activeStep, setActiveStep] = useState(1);
  const [activeClassTab, setActiveClassTab] = useState('6');

  const [projects, setProjects] = useState<{ [key: string]: ProjectData }>({
    '6': initialProjectData('6'),
    '7': initialProjectData('7'),
    '8': initialProjectData('8'),
    '9': initialProjectData('9'),
  });

  const [teacherInfo, setTeacherInfo] = useState({
  name: '',
  school: '',
  udiseCode: '',
  schoolType: '' as 'Middle' | 'High' | 'Higher Secondary' | '',
  block: 'Kadayampatti',
  district: 'Salem',
  teacherEmisId: '',
  teacherSubject: '',
  schoolEmail: '',
});

  const [uploadedPDFs, setUploadedPDFs] = useState<{ [key: string]: File | null }>({
    '6': null,
    '7': null,
    '8': null,
    '9': null,
  });

  const [uploadedZip, setUploadedZip] = useState<File | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isZipping, setIsZipping] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [showRestoreModal, setShowRestoreModal] = useState(false);
  const [hasDraft, setHasDraft] = useState(false);

  const pdfRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const savedData = localStorage.getItem('sparkchamp_draft');
    if (savedData) {
      setHasDraft(true);
      setShowRestoreModal(true);
    }
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      const dataToSave = {
        projects,
        teacherInfo,
        activeStep,
        activeClassTab
      };
      localStorage.setItem('sparkchamp_draft', JSON.stringify(dataToSave));
    }, 30000);

    return () => clearInterval(timer);
  }, [projects, teacherInfo, activeStep, activeClassTab]);

  const restoreDraft = () => {
    const savedData = localStorage.getItem('sparkchamp_draft');
    if (savedData) {
      try {
        const {
          projects: savedProjects,
          teacherInfo: savedTeacherInfo,
          activeStep: savedStep,
          activeClassTab: savedTab
        } = JSON.parse(savedData);

        setProjects(savedProjects);
        setTeacherInfo(savedTeacherInfo);
        setActiveStep(savedStep);
        setActiveClassTab(savedTab);
        setShowRestoreModal(false);
      } catch (e) {
        console.error('Failed to restore draft', e);
      }
    }
  };

  const clearDraft = () => {
    localStorage.removeItem('sparkchamp_draft');
    setShowRestoreModal(false);
    setHasDraft(false);
  };

  const handleInputChange = (field: keyof ProjectData, value: string) => {
    setProjects(prev => ({
      ...prev,
      [activeClassTab]: {
        ...prev[activeClassTab],
        [field]: value
      }
    }));
  };

  const handleSchoolSelect = (udise: string) => {
    const school = SCHOOLS.find((s: any) => s.udise === udise);

    if (school) {
      setTeacherInfo(prev => ({
        ...prev,
        udiseCode: udise,
        school: school.name,
        schoolType: school.type
      }));

      if (school.type === 'Middle' && activeClassTab === '9') {
        setActiveClassTab('6');
      }
    } else {
      setTeacherInfo(prev => ({
        ...prev,
        udiseCode: udise,
        school: '',
        schoolType: ''
      }));
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach((file: File) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setProjects(prev => ({
            ...prev,
            [activeClassTab]: {
              ...prev[activeClassTab],
              images: [...prev[activeClassTab].images, reader.result as string]
            }
          }));
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeImage = (idx: number) => {
    setProjects(prev => ({
      ...prev,
      [activeClassTab]: {
        ...prev[activeClassTab],
        images: prev[activeClassTab].images.filter((_, i) => i !== idx)
      }
    }));
  };

  const generateSinglePDF = async (classId: string, shouldDownload = true) => {
    const previousTab = activeClassTab;
    setIsGenerating(true);

    try {
      if (activeClassTab !== classId) {
        setActiveClassTab(classId);
        await new Promise(resolve => setTimeout(resolve, 700));
      } else {
        await new Promise(resolve => setTimeout(resolve, 700));
      }

      if (!pdfRef.current) {
        throw new Error('Preview element not found');
      }

      const canvas = await html2canvas(pdfRef.current, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        scrollY: -window.scrollY,
        windowWidth: pdfRef.current.scrollWidth,
        windowHeight: pdfRef.current.scrollHeight
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.95);
      const pdf = new jsPDF('p', 'mm', 'a4');

      const pageWidth = 210;
      const pageHeight = 297;
      const imgWidth = pageWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      const fileName = `SPARKCHAMP_${teacherInfo.udiseCode || 'SCHOOL'}_Class_${classId}.pdf`;

      if (shouldDownload) {
        const blob = pdf.output('blob');
        saveAs(blob, fileName);
      }

      if (previousTab !== classId) {
        setActiveClassTab(previousTab);
      }

      return { pdf, fileName, blob: pdf.output('blob') };
    } catch (error) {
      console.error('PDF generation failed:', error);
      alert(
        'PDF Generation failed. Please try again. Error: ' +
          (error instanceof Error ? error.message : String(error))
      );

      if (previousTab !== classId) {
        setActiveClassTab(previousTab);
      }

      return null;
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePDFUpload = (classId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedPDFs(prev => ({ ...prev, [classId]: file }));
    }
  };

  const generateZipFromUploads = async () => {
    const validation = validateUploadedPdfs(teacherInfo.schoolType, uploadedPDFs);

    if (!validation.ok) {
      if (validation.step) setActiveStep(validation.step);
      alert(validation.message);
      return;
    }

    setIsZipping(true);
    const zip = new JSZip();

    try {
      const requiredClasses = getRequiredClasses(teacherInfo.schoolType);

      requiredClasses.forEach((classId) => {
        const file = uploadedPDFs[classId];
        if (file instanceof File) {
          zip.file(file.name, file);
        }
      });

      const content = await zip.generateAsync({ type: 'blob' });
      const zipName = `SPARKCHAMP_Projects_${teacherInfo.udiseCode || 'Salem'}.zip`;

      saveAs(content, zipName);
      setUploadedZip(new File([content], zipName, { type: 'application/zip' }));
      setActiveStep(3);
    } catch (error) {
      console.error('ZIP generation failed:', error);
      alert(`ZIP generation failed: ${getErrorMessage(error)}`);
    } finally {
      setIsZipping(false);
    }
  };

  const generateZipFromData = async () => {
    if (!teacherInfo.udiseCode) {
      alert('Please select a school first.');
      setActiveStep(1);
      return;
    }

    const requiredClasses = getRequiredClasses(teacherInfo.schoolType);
    setIsZipping(true);
    const zip = new JSZip();

    try {
      for (const classId of requiredClasses) {
        const result = await generateSinglePDF(classId, false);
        if (result) {
          zip.file(result.fileName, result.blob);
        }
      }

      const content = await zip.generateAsync({ type: 'blob' });
      const zipName = `SPARKCHAMP_Projects_${teacherInfo.udiseCode || 'Salem'}.zip`;

      saveAs(content, zipName);
      setUploadedZip(new File([content], zipName, { type: 'application/zip' }));
      setActiveStep(3);
    } catch (error) {
      console.error('ZIP generation failed:', error);
      alert(`ZIP generation failed: ${getErrorMessage(error)}`);
    } finally {
      setIsZipping(false);
    }
  };

  const sendEmailToSalem = async () => {
  if (!uploadedZip) {
    alert('Please upload the generated ZIP folder first.');
    return;
  }

  if (!teacherInfo.udiseCode) {
    alert('Please select the UDISE code in Step 1.');
    setActiveStep(1);
    return;
  }

  if (!teacherInfo.school) {
    alert('School name is missing. Please reselect the UDISE code in Step 1.');
    setActiveStep(1);
    return;
  }

  if (!teacherInfo.name.trim()) {
    alert('Please enter teacher name in Step 1.');
    setActiveStep(1);
    return;
  }

  const classesMentioned =
    teacherInfo.schoolType === 'Middle' ? '6, 7, and 8' : '6, 7, 8, and 9';

  const email = 'dietslmtnspark@gmail.com';
  const subject = `SPARKCHAMP Projects Submission - ${teacherInfo.udiseCode} - ${teacherInfo.school}`;
  const body = `Respected Sir/Madam,

I am submitting the SPARKCHAMP projects for classes ${classesMentioned} from ${teacherInfo.school} (UDISE: ${teacherInfo.udiseCode}).

Teacher Name: ${teacherInfo.name.trim()}
Block: ${teacherInfo.block}
District: ${teacherInfo.district}

Please find the attached ZIP folder containing the project reports.

Regards,
${teacherInfo.name.trim()}`;

  let submissionSaved = false;

  try {
    await addDoc(collection(db, 'submissions'), {
  udiseCode: teacherInfo.udiseCode,
  schoolName: teacherInfo.school,
  teacherName: teacherInfo.name.trim(),
  teacherEmisId: teacherInfo.teacherEmisId || '',
  teacherSubject: teacherInfo.teacherSubject || '',
  schoolEmail: teacherInfo.schoolEmail || '',
  zipFileName: uploadedZip.name,
  schoolType: teacherInfo.schoolType || '',
  block: teacherInfo.block || '',
  district: teacherInfo.district || '',
  submittedAt: serverTimestamp()
});

    submissionSaved = true;
  } catch (error) {
    console.error('Error recording submission:', error);
  }

  const mailtoUrl = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  window.location.href = mailtoUrl;
  setShowEmailModal(true);

  if (!submissionSaved) {
    alert('Email opened successfully, but submission record was not saved in database.');
  }
};

  const currentProject = projects[activeClassTab];

  return (
    <section id="sparkchamp" className="py-24 px-4 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-xs font-black tracking-widest mb-6">
            <Zap className="w-4 h-4" />
            <span>SPARKCHAMP PORTAL</span>
          </div>
          <h2 className="text-4xl font-black font-display mb-4 text-slate-900">
            Official Project Submission
          </h2>
          <p className="text-slate-600 max-w-2xl mx-auto font-medium">
            Complete the three-step process to document, bundle, and submit your school's SPARKCHAMP projects.
          </p>

          {hasDraft && !showRestoreModal && (
            <button
              onClick={() => setShowRestoreModal(true)}
              className="mt-4 text-xs font-bold text-primary hover:underline flex items-center gap-1 mx-auto"
            >
              <Archive className="w-3 h-3" />
              Restore from saved draft
            </button>
          )}
        </div>

        <div className="flex justify-between items-center max-w-4xl mx-auto mb-16 relative">
          <div className="absolute top-1/2 left-0 w-full h-0.5 bg-slate-200 -z-10"></div>
          {[1, 2, 3].map(step => (
            <button
              key={step}
              onClick={() => setActiveStep(step)}
              className={`w-12 h-12 rounded-full flex items-center justify-center font-bold transition-all border-4 ${
                activeStep >= step
                  ? 'bg-primary border-primary text-white shadow-lg shadow-primary/30'
                  : 'bg-white border-slate-200 text-slate-400'
              }`}
            >
              {step}
            </button>
          ))}
          <div className="absolute top-16 left-0 w-full flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-400">
            <span className={activeStep === 1 ? 'text-primary' : ''}>1. Entry & PDF</span>
            <span className={activeStep === 2 ? 'text-primary' : ''}>2. ZIP Bundle</span>
            <span className={activeStep === 3 ? 'text-primary' : ''}>3. Submission</span>
          </div>
        </div>

        {activeStep === 1 && (
  <div className="grid lg:grid-cols-2 gap-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <>
            <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
  <h4 className="text-lg font-bold mb-6 flex items-center gap-2 text-slate-900">
    <div className="w-1.5 h-6 bg-primary rounded-full"></div>
    School & Teacher Information
  </h4>

  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
    <div className="md:col-span-2 space-y-2">
      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">
        UDISE Code (Select School)
      </label>
      <select
        className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 focus:outline-none focus:border-primary transition-all text-sm font-medium appearance-none"
        value={teacherInfo.udiseCode}
        onChange={e => handleSchoolSelect(e.target.value)}
      >
        <option value="">Select UDISE Code</option>
        {SCHOOLS.map(s => (
          <option key={s.udise} value={s.udise}>
            {s.udise} - {s.name}
          </option>
        ))}
      </select>
    </div>

    <div className="space-y-2">
      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">
        Teacher Name
      </label>
      <input
        type="text"
        className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 focus:outline-none focus:border-primary transition-all text-sm font-medium"
        placeholder="Teacher Name"
        value={teacherInfo.name}
        onChange={e => setTeacherInfo({ ...teacherInfo, name: e.target.value })}
      />
    </div>

    <div className="space-y-2">
      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">
        Teacher EMIS ID
      </label>
      <input
        type="text"
        className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 focus:outline-none focus:border-primary transition-all text-sm font-medium"
        placeholder="Teacher EMIS ID"
        value={teacherInfo.teacherEmisId}
        onChange={e => setTeacherInfo({ ...teacherInfo, teacherEmisId: e.target.value })}
      />
    </div>

    <div className="space-y-2">
      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">
        Teacher Subject
      </label>
      <input
        type="text"
        className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 focus:outline-none focus:border-primary transition-all text-sm font-medium"
        placeholder="Teacher Subject"
        value={teacherInfo.teacherSubject}
        onChange={e => setTeacherInfo({ ...teacherInfo, teacherSubject: e.target.value })}
      />
    </div>

    <div className="space-y-2">
      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">
        School Name
      </label>
      <input
        type="text"
        readOnly
        className="w-full bg-slate-100 border border-slate-100 rounded-xl px-4 py-3 focus:outline-none text-sm font-medium text-slate-500 cursor-not-allowed"
        placeholder="School Name (Auto)"
        value={teacherInfo.school}
      />
    </div>
  </div>
</div>

              <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
                <div className="flex justify-between items-center mb-6">
                  <h4 className="text-lg font-bold flex items-center gap-2 text-slate-900">
                    <div className="w-1.5 h-6 bg-secondary rounded-full"></div>
                    I. Student Profile
                  </h4>

                  <div className="flex items-center gap-3">
                    <select
                      className="bg-slate-50 border border-slate-100 rounded-lg px-2 py-1 text-xs font-bold focus:outline-none focus:border-primary"
                      value={activeClassTab}
                      onChange={(e) => setActiveClassTab(e.target.value)}
                    >
                      <option value="6">Class 6</option>
                      <option value="7">Class 7</option>
                      <option value="8">Class 8</option>
                      {teacherInfo.schoolType !== 'Middle' && <option value="9">Class 9</option>}
                    </select>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase ml-1">
                        Student Name
                      </label>
                      <input
                        type="text"
                        className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 focus:outline-none focus:border-primary transition-all text-sm font-medium"
                        placeholder="Name"
                        value={currentProject.studentName}
                        onChange={e => handleInputChange('studentName', e.target.value)}
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase ml-1">
                        EMIS ID
                      </label>
                      <input
                        type="text"
                        className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 focus:outline-none focus:border-primary transition-all text-sm font-medium"
                        placeholder="EMIS ID"
                        value={currentProject.emisId}
                        onChange={e => handleInputChange('emisId', e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase ml-1">
                        Class
                      </label>
                      <input
                        type="text"
                        readOnly
                        className="w-full bg-slate-100 border border-slate-100 rounded-xl px-4 py-3 focus:outline-none text-sm font-medium text-slate-500 cursor-not-allowed"
                        value={`Class ${activeClassTab}`}
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase ml-1">
                        Section
                      </label>
                      <input
                        type="text"
                        className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 focus:outline-none focus:border-primary transition-all text-sm font-medium"
                        placeholder="Section (e.g. A)"
                        value={currentProject.section}
                        onChange={e => handleInputChange('section', e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-8">
                  <h4 className="text-lg font-bold flex items-center gap-2 text-slate-900 mb-6">
                    <div className="w-1.5 h-6 bg-primary rounded-full"></div>
                    II. Project Details
                  </h4>

                  <div className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase ml-1">
                        Project Title
                      </label>
                      <input
                        type="text"
                        className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 focus:outline-none focus:border-primary transition-all text-sm font-medium"
                        placeholder="Title"
                        value={currentProject.title}
                        onChange={e => handleInputChange('title', e.target.value)}
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase ml-1">
                        Subject
                      </label>
                      <input
                        type="text"
                        className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 focus:outline-none focus:border-primary transition-all text-sm font-medium"
                        placeholder="Subject"
                        value={currentProject.subject}
                        onChange={e => handleInputChange('subject', e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase ml-1">
                        Digital Tool Used
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {DIGITAL_TOOLS.map(tool => (
                          <button
                            type="button"
                            key={tool}
                            onClick={() => handleInputChange('digitalTool', tool)}
                            className={`px-3 py-2 rounded-lg text-[10px] font-bold border transition-all ${
                              currentProject.digitalTool === tool
                                ? 'bg-primary text-white border-primary shadow-lg shadow-primary/20'
                                : 'bg-slate-50 text-slate-500 border-slate-100 hover:border-primary/30'
                            }`}
                          >
                            {tool}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-8">
                  <h4 className="text-lg font-bold flex items-center gap-2 text-slate-900 mb-6">
                    <div className="w-1.5 h-6 bg-accent rounded-full"></div>
                    III. Project Execution (Step-by-Step)
                  </h4>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase ml-1">
                      Describe how you completed the project in 3–4 simple steps
                    </label>
                    <textarea
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 focus:outline-none focus:border-primary transition-all text-sm font-medium min-h-[120px]"
                      placeholder={`1. First step...\n2. Second step...\n3. Third step...`}
                      value={currentProject.executionSteps}
                      onChange={e => handleInputChange('executionSteps', e.target.value)}
                    />
                  </div>
                </div>

                <div className="mt-8">
                  <h4 className="text-lg font-bold flex items-center gap-2 text-slate-900 mb-6">
                    <div className="w-1.5 h-6 bg-secondary rounded-full"></div>
                    IV. Project Output
                  </h4>
                  <div className="space-y-4">
                    <div className="relative group">
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                      />
                      <div className="border border-dashed border-slate-200 rounded-xl p-4 text-center group-hover:bg-slate-50 transition-all">
                        <Upload className="w-5 h-5 text-slate-400 mx-auto mb-1" />
                        <p className="text-[10px] font-bold text-slate-500">
                          Upload Screenshot / Result
                        </p>
                      </div>
                    </div>

                    {currentProject.images.length > 0 && (
                      <div className="grid grid-cols-4 gap-2">
                        {currentProject.images.map((img, idx) => (
                          <div
                            key={idx}
                            className="relative group aspect-square rounded-lg overflow-hidden border border-slate-100"
                          >
                            <img src={img} alt="" className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={() => removeImage(idx)}
                              className="absolute top-1 right-1 bg-white/80 hover:bg-white text-slate-900 p-1 rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-8">
                  <h4 className="text-lg font-bold flex items-center gap-2 text-slate-900 mb-6">
                    <div className="w-1.5 h-6 bg-slate-900 rounded-full"></div>
                    V. Project Link
                  </h4>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase ml-1">
                      Link to Audio, Video, or Code
                    </label>
                    <input
                      type="text"
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 focus:outline-none focus:border-primary transition-all text-sm font-medium"
                      placeholder="https://..."
                      value={currentProject.projectLink}
                      onChange={e => handleInputChange('projectLink', e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </>

            <div className="relative">
              <div className="sticky top-24">
                <div
                  ref={pdfRef}
                  className="bg-white shadow-2xl rounded-sm overflow-hidden border border-slate-200 mx-auto relative text-slate-900"
                  style={{
                    width: '100%',
                    maxWidth: '595px',
                    minHeight: '842px',
                    padding: '40px',
                    fontFamily: 'serif'
                  }}
                >
                  <div className="text-center mb-8">
                    <div className="text-sm font-bold uppercase tracking-widest mb-1">
                      SPARKCHAMP Competition
                    </div>
                    <div className="text-xs font-bold uppercase mb-1">
                      TNSPARK PROJECT SUBMISSION FORM (2025-26)
                    </div>
                    <div className="text-[10px] font-medium italic">
                      Salem District - Kadayampatti Block.
                    </div>
                  </div>

  <div className="border-t border-slate-300 my-4"></div>
  <div className="mb-6">
  <div className="text-[11px] font-bold mb-3">I. STUDENT PROFILE</div>
  <div className="space-y-2 text-[10px] ml-4">
    <div className="flex">
      <span className="w-32">• Student Name</span>
      <span>: {currentProject.studentName || '____________________'}</span>
    </div>
    <div className="flex">
      <span className="w-32">• Student EMIS ID</span>
      <span>: {currentProject.emisId || '____________________'}</span>
    </div>
    <div className="flex">
      <span className="w-32">• Class & Section</span>
      <span>: Class {activeClassTab} {currentProject.section ? `- ${currentProject.section}` : ''}</span>
    </div>
    <div className="flex">
      <span className="w-32">• School Name</span>
      <span>: {teacherInfo.school || '____________________'}</span>
    </div>
    <div className="flex">
      <span className="w-32">• UDISE Code</span>
      <span>: {teacherInfo.udiseCode || '____________________'}</span>
    </div>
  </div>
</div>

<div className="border-t border-slate-300 my-4"></div>
<div className="mb-6">
  <div className="text-[11px] font-bold mb-3">II. TEACHER DETAILS</div>
  <div className="space-y-2 text-[10px] ml-4">
    <div className="flex">
      <span className="w-32">• Teacher Name</span>
      <span>: {teacherInfo.name || '____________________'}</span>
    </div>
    <div className="flex">
      <span className="w-32">• Teacher EMIS ID</span>
      <span>: {teacherInfo.teacherEmisId || '____________________'}</span>
    </div>
    <div className="flex">
      <span className="w-32">• Teacher Subject</span>
      <span>: {teacherInfo.teacherSubject || '____________________'}</span>
    </div>
    <div className="flex">
      <span className="w-32">• Block</span>
      <span>: {teacherInfo.block || '____________________'}</span>
    </div>
    <div className="flex">
      <span className="w-32">• District</span>
      <span>: {teacherInfo.district || '____________________'}</span>
    </div>
  </div>
</div>

<div className="border-t border-slate-300 my-4"></div>

<div className="mb-6">
  <div className="text-[11px] font-bold mb-3">III. PROJECT DETAILS</div>
  <div className="space-y-2 text-[10px] ml-4">
    <div className="flex">
      <span className="w-32">• Project Title</span>
      <span>: {currentProject.title || '____________________'}</span>
    </div>
    <div className="flex">
      <span className="w-32">• Subject</span>
      <span>: {currentProject.subject || '____________________'}</span>
    </div>

    <div className="mt-3">
      <div className="mb-2">• Digital Tool Used: (Check one):</div>
      <div className="grid grid-cols-2 gap-y-1 gap-x-4 ml-4">
        {DIGITAL_TOOLS.map(tool => (
          <div key={tool} className="flex items-center gap-2">
            <div
              className={`w-3 h-3 border border-slate-400 flex items-center justify-center text-[8px] ${
                currentProject.digitalTool === tool ? 'bg-slate-100' : ''
              }`}
            >
              {currentProject.digitalTool === tool ? 'X' : ''}
            </div>
            <span>{tool}</span>
          </div>
        ))}
      </div>
    </div>
  </div>
</div>

<div className="border-t border-slate-300 my-4"></div>

<div className="mb-6">
  <div className="text-[11px] font-bold mb-2">IV. PROJECT EXECUTION (Step-by-Step)</div>
  <div className="text-[9px] italic text-slate-500 mb-2 ml-4">
    Describe how you completed the project in 3–4 simple steps:
  </div>
  <div className="text-[10px] ml-4 whitespace-pre-wrap leading-relaxed min-h-[60px]">
    {currentProject.executionSteps || '1.\n2.\n3.'}
  </div>
</div>

<div className="border-t border-slate-300 my-4"></div>

<div className="mb-6">
  <div className="text-[11px] font-bold mb-2">V. PROJECT OUTPUT (Paste Screenshot/Result Here)</div>
  <div className="text-[8px] italic text-slate-500 mb-4 ml-4 leading-tight">
    (Students should paste their printed screenshot, draw their Turtle Art/Maze solution, or write their Python code in this box)
  </div>

  <div className="border-2 border-dashed border-slate-200 rounded-lg p-4 min-h-[250px]">
    {currentProject.images.length > 0 ? (
      <div className="grid grid-cols-1 gap-4 w-full">
        {currentProject.images.map((img, i) => (
          <img
            key={i}
            src={img}
            alt={`Project output ${i + 1}`}
            className="w-full object-contain mx-auto border border-slate-200 rounded"
          />
        ))}
      </div>
    ) : (
      <div className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">
        [ SPACE FOR PROJECT SCREENSHOT / CODE / GRAPH ]
      </div>
    )}
  </div>
</div>

<div className="border-t border-slate-300 my-4"></div>

<div className="mb-6">
  <div className="text-[11px] font-bold mb-2">VI. PROJECT LINK:</div>
  <div className="text-[8px] italic text-slate-500 mb-2 ml-4">
    (If you have any links( Audio, Video or Code) related to project paste that link here):
  </div>
  <div className="text-[10px] ml-4 border-b border-slate-200 pb-1 min-h-[20px]">
    {currentProject.projectLink || '________________________________________________________________________'}
  </div>
</div>

                <div className="mt-6 flex justify-center">
                  <button
                    type="button"
                    onClick={() => generateSinglePDF(activeClassTab)}
                    disabled={isGenerating}
                    className="bg-white text-primary border-2 border-primary font-black text-[10px] uppercase tracking-widest px-8 py-3 rounded-full hover:bg-primary hover:text-white transition-all shadow-xl shadow-primary/10 flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    {isGenerating ? 'Generating...' : `Download Class ${activeClassTab} PDF`}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        )}

        {activeStep === 2 && (
          <div className="max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-white p-10 rounded-[40px] border border-slate-200 shadow-sm text-center">
              <div className="w-20 h-20 bg-secondary/10 text-secondary rounded-3xl flex items-center justify-center mx-auto mb-8">
                <Archive className="w-10 h-10" />
              </div>

              <h3 className="text-2xl font-black text-slate-900 mb-4">Bundle Class Projects</h3>
              <p className="text-slate-500 mb-10 font-medium">
                Upload the {teacherInfo.schoolType === 'Middle' ? 'three' : 'four'} PDF files generated in Step 1 to create your school's final submission ZIP.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
                {['6', '7', '8', '9'].map(c => {
                  if (c === '9' && teacherInfo.schoolType === 'Middle') return null;

                  return (
                    <div key={c} className="relative group">
                      <input
                        type="file"
                        accept="application/pdf"
                        onChange={(e) => handlePDFUpload(c, e)}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                      />
                      <div
                        className={`border-2 border-dashed rounded-2xl p-6 transition-all ${
                          uploadedPDFs[c]
                            ? 'border-green-200 bg-green-50'
                            : 'border-slate-200 group-hover:border-secondary group-hover:bg-secondary/5'
                        }`}
                      >
                        {uploadedPDFs[c] ? (
                          <div className="flex items-center gap-3 text-left">
                            <FileCheck className="w-8 h-8 text-green-500" />
                            <div>
                              <div className="text-[10px] font-black text-green-600 uppercase">
                                Class {c} Ready
                              </div>
                              <div className="text-xs font-bold text-slate-600 truncate max-w-[150px]">
                                {uploadedPDFs[c]?.name}
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center gap-3 text-left">
                            <Upload className="w-8 h-8 text-slate-300 group-hover:text-secondary" />
                            <div>
                              <div className="text-[10px] font-black text-slate-400 uppercase">
                                Class {c} PDF
                              </div>
                              <div className="text-xs font-bold text-slate-400">Click to upload</div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-col gap-4">
                <button
                  type="button"
                  onClick={generateZipFromData}
                  disabled={isZipping}
                  className="w-full bg-primary text-white font-bold py-5 rounded-3xl hover:bg-primary/90 transition-all shadow-xl shadow-primary/20 flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  <Zap className="w-6 h-6" />
                  {isZipping ? 'Generating ZIP...' : 'Auto-Generate ZIP from Entry Data'}
                </button>

                <div className="flex items-center gap-4 py-2">
                  <div className="h-px bg-slate-200 flex-1"></div>
                  <span className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">
                    OR UPLOAD MANUALLY
                  </span>
                  <div className="h-px bg-slate-200 flex-1"></div>
                </div>

                <button
                  type="button"
                  onClick={generateZipFromUploads}
                  disabled={isZipping}
                  className="w-full bg-secondary text-white font-bold py-5 rounded-3xl hover:bg-secondary/90 transition-all shadow-xl shadow-secondary/20 flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  <Archive className="w-6 h-6" />
                  {isZipping ? 'Bundling...' : 'Generate ZIP from Uploaded PDFs'}
                </button>
              </div>
            </div>
          </div>
        )}

        {activeStep === 3 && (
          <div className="max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-white p-10 rounded-[40px] border border-slate-200 shadow-sm text-center">
              <div className="w-20 h-20 bg-slate-900 text-white rounded-3xl flex items-center justify-center mx-auto mb-8">
                <Mail className="w-10 h-10" />
              </div>

              <h3 className="text-2xl font-black text-slate-900 mb-4">Official Submission</h3>
              <p className="text-slate-500 mb-10 font-medium">
                Upload the ZIP folder generated in Step 2 and send it to the Salem District Office.
              </p>

              <div className="mb-10">
                <div className="relative group">
                  <input
                    type="file"
                    accept=".zip"
                    onChange={(e) => setUploadedZip(e.target.files?.[0] || null)}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  />
                  <div
                    className={`border-2 border-dashed rounded-3xl p-12 transition-all ${
                      uploadedZip
                        ? 'border-primary bg-primary/5'
                        : 'border-slate-200 group-hover:border-primary group-hover:bg-primary/5'
                    }`}
                  >
                    {uploadedZip ? (
                      <div className="flex flex-col items-center gap-4">
                        <CheckCircle2 className="w-12 h-12 text-primary" />
                        <div>
                          <div className="text-sm font-black text-primary uppercase tracking-widest mb-1">
                            ZIP Folder Attached
                          </div>
                          <div className="text-xs font-bold text-slate-600">{uploadedZip.name}</div>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-4">
                        <Upload className="w-12 h-12 text-slate-300 group-hover:text-primary" />
                        <div>
                          <div className="text-sm font-black text-slate-400 uppercase tracking-widest mb-1">
                            Upload Final ZIP
                          </div>
                          <div className="text-xs font-bold text-slate-400">Click to select file</div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <button
  onClick={sendEmailToSalem}
  disabled={!uploadedZip || !teacherInfo.udiseCode || !teacherInfo.school || !teacherInfo.name.trim()}
  className="w-full bg-slate-900 text-white font-bold py-5 rounded-3xl hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/20 flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
>
  <Send className="w-6 h-6" />
  Send Email to SALEM
</button>

              <div className="mt-8 p-4 bg-slate-50 rounded-2xl border border-slate-100 text-left">
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
                  Recipient Information
                </div>
                <div className="text-sm font-bold text-slate-700">DIET Salem (TN SPARK)</div>
                <div className="text-xs font-medium text-primary">dietslmtnspark@gmail.com</div>
              </div>
            </div>
          </div>
        )}
      </div>

      <AnimatePresence>
        {showRestoreModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white w-full max-w-md rounded-[2rem] shadow-2xl p-8 text-center"
            >
              <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-6">
                <Archive className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-2">Restore Draft?</h3>
              <p className="text-slate-500 mb-8">
                We found a saved draft from your previous session. Would you like to restore it and continue where you left off?
              </p>
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={clearDraft}
                  className="flex-1 px-6 py-3 rounded-xl font-bold text-slate-400 hover:bg-slate-50 transition-all"
                >
                  Discard
                </button>
                <button
                  type="button"
                  onClick={restoreDraft}
                  className="flex-1 bg-primary text-white font-bold px-6 py-3 rounded-xl hover:bg-primary/90 transition-all shadow-lg shadow-primary/20"
                >
                  Restore
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

            {/* Email Confirmation Modal */}
      <AnimatePresence>
        {showEmailModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden p-8 text-center"
            >
              <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-6">
                <Mail className="w-8 h-8" />
              </div>

              <h3 className="text-2xl font-bold text-slate-900 mb-3">Email App Opened</h3>

              <p className="text-slate-500 mb-6">
                Your mail app should open now. Please attach the generated ZIP file manually and send it to DIET Salem.
              </p>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-left mb-6">
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
                  Recipient Information
                </div>
                <div className="text-sm font-bold text-slate-700">DIET Salem (TN SPARK)</div>
                <div className="text-xs font-medium text-primary">dietslmtnspark@gmail.com</div>
                {uploadedZip && (
                  <div className="text-xs font-medium text-slate-500 mt-2">
                    ZIP File: {uploadedZip.name}
                  </div>
                )}
              </div>

              <button
                onClick={() => setShowEmailModal(false)}
                className="w-full bg-primary text-white font-bold px-6 py-3 rounded-xl hover:bg-primary/90 transition-all shadow-lg shadow-primary/20"
              >
                OK
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
};