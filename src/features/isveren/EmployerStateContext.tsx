"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { useDemo } from "@/lib/store";
import {
  EMPLOYER_APPLICANTS,
  type ApplicationStage,
  type EmployerApplicant,
} from "@/mocks/isveren";

export interface ApplicantSessionState extends EmployerApplicant {
  note: string;
  interviewAt: string;
}

export interface EmployerCompanyProfile {
  name: string;
  sector: string;
  city: string;
  description: string;
  website: string;
}

interface EmployerContextValue {
  applicants: ApplicantSessionState[];
  updateApplicantStage: (id: string, stage: ApplicationStage) => void;
  updateApplicantNote: (id: string, note: string) => void;
  updateApplicantInterview: (id: string, interviewAt: string) => void;
  companyProfile: EmployerCompanyProfile;
  updateCompanyProfile: (patch: Partial<EmployerCompanyProfile>) => void;
}

const EmployerStateContext = createContext<EmployerContextValue | null>(null);

export function EmployerStateProvider({ children }: { children: ReactNode }) {
  const { state } = useDemo();
  const baseCompany = state.companies.find((c) => c.id === state.employerCompanyId) ?? state.companies[0];

  const [applicants, setApplicants] = useState<ApplicantSessionState[]>(() =>
    EMPLOYER_APPLICANTS.map((a) => ({
      ...a,
      note: a.initialNote ?? "",
      interviewAt: a.initialInterviewAt ?? "",
    })),
  );

  const [companyOverride, setCompanyOverride] = useState<Partial<EmployerCompanyProfile>>({});

  const companyProfile: EmployerCompanyProfile = {
    name: companyOverride.name ?? baseCompany?.name ?? "Çankaya Doğum Merkezi (örnek)",
    sector: companyOverride.sector ?? baseCompany?.sector ?? "Sağlık",
    city: companyOverride.city ?? baseCompany?.city ?? "Ankara",
    description:
      companyOverride.description ??
      "Anne ve bebek sağlığı alanında hizmet veren örnek sağlık kurumu. Klinik birimlerin yanında bilgi işlem, muhasebe, hasta danışma ve kurumsal iletişim birimlerinde de farklı bölümlerden öğrencilere staj imkânı sunar.",
    website: companyOverride.website ?? "https://cankaya-dogum-ornek.example",
  };

  const updateApplicantStage = (id: string, stage: ApplicationStage) => {
    setApplicants((prev) => prev.map((a) => (a.id === id ? { ...a, stage } : a)));
  };

  const updateApplicantNote = (id: string, note: string) => {
    setApplicants((prev) => prev.map((a) => (a.id === id ? { ...a, note } : a)));
  };

  const updateApplicantInterview = (id: string, interviewAt: string) => {
    setApplicants((prev) => prev.map((a) => (a.id === id ? { ...a, interviewAt } : a)));
  };

  const updateCompanyProfile = (patch: Partial<EmployerCompanyProfile>) => {
    setCompanyOverride((prev) => ({ ...prev, ...patch }));
  };

  return (
    <EmployerStateContext.Provider
      value={{
        applicants,
        updateApplicantStage,
        updateApplicantNote,
        updateApplicantInterview,
        companyProfile,
        updateCompanyProfile,
      }}
    >
      {children}
    </EmployerStateContext.Provider>
  );
}

export function useEmployerState() {
  const ctx = useContext(EmployerStateContext);
  if (!ctx) {
    throw new Error("useEmployerState must be used inside EmployerStateProvider");
  }
  return ctx;
}
