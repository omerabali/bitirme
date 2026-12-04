"use client";
// SAHİBİ: Geliştirici B
import { JobForm } from "@/components/JobForm";
import { AppShell } from "@/components/shell";

export default function YeniIlan() {
  return (
    <AppShell side="isveren">
      <h1 className="mb-6 font-display text-3xl font-bold">Yeni ilan</h1>
      <JobForm />
    </AppShell>
  );
}
