"use client";
// SAHİBİ: Kişi 2 (Kerem) · CV Stüdyosu (S-10, S-11, S-13, S-14; A2-03, A2-04).
// Sürümler değişmez: "Bu sürüme dön" eski içerikle YENİ bir sürüm açar. PDF bu sürümde yalnızca saklanır (okuma v0.3).
import { Download, FileText, FileUp, History, Loader2, PenLine, RotateCcw, Trash2, Upload } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition, type ChangeEvent } from "react";
import { EmptyState, PageHeader, SectionCard } from "@/components/kit";
import { FadeIn, Stagger, StaggerItem } from "@/components/motion";
import { Badge, Button, ButtonLink, Notice } from "@/components/ui";
import { SAMPLE_ANALYSIS } from "@/data/seed";
import { fmtDateTime, fmtSize } from "@/lib/labels";
import { restoreVersion, saveCvVersion } from "@/lib/server/cv";
import { browserDb } from "@/lib/supabase/client";
import type { CvData, CvFinding, CvRecord, CvSectionKey } from "@/lib/types";
import { CvAnalysisPanel } from "./CvAnalysisPanel";
import { CvPreview, findingTarget, type CvHighlight } from "@/components/CvPreview";
import { cvSections, textLink } from "./presentation";
import { deleteFile, fileDownloadUrl, registerFile } from "./sunucu";
import type { CvOverview } from "./veri";

const REASON: Record<string, string> = { form: "Form", yukleme: "Yükleme", oneri: "Öneri", "geri-donus": "Geri dönüş", "ilana-ozel": "İlana özel" };
const MAX = 5 * 1024 * 1024;

async function looksLikePdf(file: File) {
  const head = new Uint8Array(await file.slice(0, 5).arrayBuffer());
  return String.fromCharCode(...head) === "%PDF-";
}

export function CvStudyo({ userId, overview, selected, justSaved, jobTitles }: {
  userId: string;
  overview: CvOverview;
  selected: CvData | null;
  justSaved: boolean;
  jobTitles: Record<string, string>;
}) {
  const router = useRouter();
  const picker = useRef<HTMLInputElement>(null);
  const [highlight, setHighlight] = useState<CvHighlight | null>(null);
  const [notice, setNotice] = useState<{ tone: "basari" | "hata" | "bilgi"; text: string } | null>(
    justSaved && selected ? { tone: "basari", text: `Kaydedildi · ${selected.label} sürüm ${selected.version}.` } : null,
  );
  const [uploading, setUploading] = useState(false);
  const [pending, start] = useTransition();
  const [busyId, setBusyId] = useState<string | null>(null);

  const cv: CvRecord | undefined = overview.cvs.find((c) => c.id === selected?.cvId);
  const versions = overview.versions.filter((v) => v.cvId === cv?.id);
  const isLatest = !!cv && selected?.version === cv.latestVersion;

  async function upload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.currentTarget.files?.[0];
    e.currentTarget.value = "";
    if (!file) return;
    setNotice(null);
    if (!/\.pdf$/i.test(file.name) || !(await looksLikePdf(file))) return setNotice({ tone: "hata", text: "Yalnızca PDF yükleyebilirsin." });
    if (file.size > MAX) return setNotice({ tone: "hata", text: "Dosya 5 MB’tan büyük. Daha küçük bir PDF seç." });
    setUploading(true);
    try {
      const path = `${userId}/${crypto.randomUUID()}.pdf`;
      const { error } = await browserDb().storage.from("cv-files").upload(path, file, { contentType: "application/pdf", upsert: false });
      if (error) throw error;
      const r = await registerFile({ path, fileName: file.name, size: file.size });
      setNotice(r.ok ? { tone: "basari", text: `${file.name} yüklendi. Bu sürümde PDF saklanır; içeriğinin CV’ne aktarılması sonraki sürümde.` } : { tone: "hata", text: r.error });
      if (r.ok) router.refresh();
    } catch {
      setNotice({ tone: "hata", text: "Yükleme tamamlanamadı. Bağlantını kontrol edip tekrar dene." });
    } finally {
      setUploading(false);
    }
  }

  function act(id: string, fn: () => Promise<void>) {
    setBusyId(id);
    start(async () => {
      await fn();
      setBusyId(null);
    });
  }

  function goTo(id: string) {
    const target = document.getElementById(id);
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function showFinding(finding: CvFinding) {
    setHighlight({ section: finding.section, recordId: finding.recordId, quote: finding.quote });
    requestAnimationFrame(() => goTo(findingTarget(finding)));
  }

  async function accept(finding: CvFinding, before: string, text: string) {
    if (!selected || !cv) return false;
    const content = finding.section === "ozet"
      ? { ...selected, summary: text }
      : { ...selected, experience: selected.experience.map((e) => (e.id === finding.recordId ? { ...e, bullets: e.bullets.map((b) => (b === before ? text : b)) } : e)) };
    const r = await saveCvVersion({ content, requestId: crypto.randomUUID(), cvId: cv.id, reason: "oneri" });
    if (r.ok) router.push(`/aday/cv?surum=${r.data.id}&kaydedildi=1`);
    return r.ok;
  }

  const uploadButton = (
    <Button variant="ikincil" disabled={uploading} onClick={() => picker.current?.click()} aria-busy={uploading}>
      {uploading ? <Loader2 size={16} className="animate-spin motion-reduce:animate-none" aria-hidden /> : <Upload size={16} aria-hidden />}
      {uploading ? "Yükleniyor…" : "PDF yükle"}
    </Button>
  );

  return (
    <FadeIn className="max-sm:[&>div:first-child>div:first-child]:basis-full">
      <PageHeader
        title="CV Stüdyosu"
        description="CV’nin sürümleri, ilana özel CV’lerin ve yüklediğin dosyalar. Her kayıt yeni bir sürümdür; başvurularda hangi sürümü gönderdiğin değişmez."
        actions={
          <>
            {uploadButton}
            <ButtonLink href={cv ? `/aday/cv/duzenle?cv=${cv.id}` : "/aday/cv/duzenle"}>
              <PenLine size={16} aria-hidden /> {cv ? "Düzenle" : "CV oluştur"}
            </ButtonLink>
          </>
        }
      />
      <input ref={picker} type="file" accept="application/pdf,.pdf" hidden onChange={upload} />
      {notice && <Notice tone={notice.tone} className="mb-4">{notice.text}</Notice>}

      {!selected ? (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
          <EmptyState
            icon={FileText}
            title="Henüz CV’n yok"
            text="Formu doldurarak sıfırdan oluştur; ilk kayıt sürüm 1 olur. PDF’in varsa saklamak için yükleyebilirsin; içeriği forma aktarma sonraki sürümde gelecek."
            action={<div className="flex flex-wrap justify-center gap-2"><ButtonLink href="/aday/cv/duzenle"><PenLine size={16} aria-hidden /> Sıfırdan oluştur</ButtonLink>{uploadButton}</div>}
          />
          <FilesCard overview={overview} busyId={busyId} pending={pending} act={act} setNotice={setNotice} />
        </div>
      ) : (
        <div className="grid items-start gap-4 md:grid-cols-[minmax(0,1fr)_minmax(260px,.8fr)] xl:grid-cols-[250px_minmax(0,1fr)_minmax(280px,.75fr)]">
          <div className="grid gap-4 md:col-span-2 xl:sticky xl:top-4 xl:col-span-1">
            <SectionCard title="CV’lerim">
              <ul className="grid gap-1.5" role="list">
                {overview.cvs.map((c) => {
                  const latestId = overview.versions.find((v) => v.cvId === c.id && v.versionNo === c.latestVersion)?.id;
                  const on = c.id === cv?.id;
                  return (
                    <li key={c.id}>
                      <Link href={latestId ? `/aday/cv?surum=${latestId}` : "/aday/cv"} aria-current={on ? "page" : undefined}
                        className={`block rounded-md border px-3 py-2 text-sm transition ${on ? "border-kursun bg-kursun-acik" : "border-transparent hover:border-cizgi hover:bg-kagit"}`}>
                        <span className="block font-semibold">{c.label}</span>
                        <span className="block text-xs text-soluk">
                          {c.isMain ? "Ana CV" : `İlana özel${c.jobId && jobTitles[c.jobId] ? " · " + jobTitles[c.jobId] : ""}`} · {c.latestVersion} sürüm
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </SectionCard>
            <SectionCard title="Sürümler" action={<History size={16} className="text-soluk" aria-hidden />}>
              <ol className="grid gap-1.5">
                {versions.map((v) => {
                  const on = v.id === selected.id;
                  return (
                    <li key={v.id} className={`rounded-md border px-3 py-2 text-sm ${on ? "border-kursun bg-kursun-acik" : "border-cizgi"}`}>
                      <div className="flex items-center justify-between gap-2">
                        <Link href={`/aday/cv?surum=${v.id}`} className="font-semibold hover:underline decoration-form/50 hover:decoration-form underline-offset-4" aria-current={on ? "true" : undefined}>
                          Sürüm {v.versionNo}
                        </Link>
                        <Badge>{REASON[v.reason] ?? v.reason}</Badge>
                      </div>
                      <p className="text-xs text-soluk">{fmtDateTime(v.createdAt)}</p>
                      {on && !isLatest && (
                        <Button variant="sade" className="mt-1 !py-0 text-xs" disabled={pending}
                          onClick={() => act(v.id, async () => {
                            const r = await restoreVersion(v.id, crypto.randomUUID());
                            if (r.ok) router.push(`/aday/cv?surum=${r.data.id}&kaydedildi=1`);
                            else setNotice({ tone: "hata", text: r.error });
                          })}>
                          {busyId === v.id ? <Loader2 size={13} className="animate-spin" aria-hidden /> : <RotateCcw size={13} aria-hidden />} Bu sürüme dön
                        </Button>
                      )}
                    </li>
                  );
                })}
              </ol>
            </SectionCard>
            <nav aria-label="CV bölümleri" className="hidden xl:block">
              <SectionCard title="Bölümler">
                <Stagger className="grid gap-1">
                  {(Object.keys(cvSections) as CvSectionKey[]).map((key) => (
                    <StaggerItem key={key}>
                      <a href={"#cv-" + key} className={textLink + " inline-block py-0.5 text-sm"} onClick={(e) => { e.preventDefault(); setHighlight(null); goTo("cv-" + key); }}>{cvSections[key]}</a>
                    </StaggerItem>
                  ))}
                </Stagger>
              </SectionCard>
            </nav>
          </div>
          <div className="min-w-0 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="kursun">{selected.label} · sürüm {selected.version}</Badge>
              {isLatest ? <Badge tone="uyum">En güncel</Badge> : <Badge tone="eksik">Eski sürüm · değiştirilemez</Badge>}
              {!cv?.isMain && <Badge tone="isaret">İlana özel</Badge>}
            </div>
            <CvPreview cv={selected} highlight={highlight} />
          </div>
          <div className="grid min-w-0 gap-4">
            <FilesCard overview={overview} busyId={busyId} pending={pending} act={act} setNotice={setNotice} />
            <div>
              <Notice tone="bilgi" className="mb-3">Aşağıdaki analiz <strong>örnektir</strong>; gerçek CV analizi sonraki sürümde açılacak. Özet önerisini kabul edersen yeni sürüm kaydedilir.</Notice>
              <CvAnalysisPanel cv={selected} analysis={SAMPLE_ANALYSIS} onHighlight={showFinding} onAccept={accept} onUpload={() => picker.current?.click()} />
            </div>
          </div>
        </div>
      )}
    </FadeIn>
  );
}

function FilesCard({ overview, busyId, pending, act, setNotice }: {
  overview: CvOverview;
  busyId: string | null;
  pending: boolean;
  act: (id: string, fn: () => Promise<void>) => void;
  setNotice: (n: { tone: "basari" | "hata" | "bilgi"; text: string } | null) => void;
}) {
  const router = useRouter();
  return (
    <SectionCard title="Yüklediğim dosyalar" action={<FileUp size={16} className="text-soluk" aria-hidden />}>
      {overview.files.length ? (
        <ul className="grid gap-2">
          {overview.files.map((f) => (
            <li key={f.id} className="flex items-center gap-3 rounded-md border border-cizgi p-2.5">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-eksik-acik text-eksik"><FileText size={17} aria-hidden /></span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold" title={f.fileName}>{f.fileName}</p>
                <p className="text-xs text-soluk">{fmtSize(f.sizeBytes)} · {fmtDateTime(f.createdAt)} · Saklanıyor</p>
              </div>
              <button type="button" className="rounded-md p-1.5 text-soluk hover:bg-kagit hover:text-murekkep disabled:opacity-40" disabled={pending} aria-label={`${f.fileName} indir`}
                onClick={() => act(f.id + "i", async () => {
                  const r = await fileDownloadUrl(f.id);
                  if (r.ok) window.location.assign(r.data);
                  else setNotice({ tone: "hata", text: r.error });
                })}>
                {busyId === f.id + "i" ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <Download size={16} aria-hidden />}
              </button>
              <button type="button" className="rounded-md p-1.5 text-soluk hover:bg-eksik-acik hover:text-eksik disabled:opacity-40" disabled={pending} aria-label={`${f.fileName} sil`}
                onClick={() => {
                  if (!window.confirm(`“${f.fileName}” silinsin mi? Bu dosyadan oluşturulmuş CV sürümleri silinmez.`)) return;
                  act(f.id, async () => {
                    const r = await deleteFile(f.id);
                    if (r.ok) router.refresh();
                    else setNotice({ tone: "hata", text: r.error });
                  });
                }}>
                {busyId === f.id ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <Trash2 size={16} aria-hidden />}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-soluk">Henüz dosya yok. Yalnızca PDF, en fazla 5 MB. Dosyaların yalnızca sana görünür.</p>
      )}
    </SectionCard>
  );
}
