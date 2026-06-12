"use client";

import { useEffect, useMemo, useState } from "react";
import { marked } from "marked";
import {
  buildFullDocument,
  defaultFormData,
  type NdaFormData,
  type PartyInfo,
} from "../lib/nda";

const inputCls =
  "w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500";

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-zinc-600">
        {label}
      </span>
      {children}
    </label>
  );
}

function PartyFields({
  legend,
  party,
  onChange,
}: {
  legend: string;
  party: PartyInfo;
  onChange: (party: PartyInfo) => void;
}) {
  return (
    <fieldset className="space-y-3 rounded-lg border border-zinc-200 p-4">
      <legend className="px-1 text-sm font-semibold text-zinc-800">
        {legend}
      </legend>
      <Field label="Company">
        <input
          className={inputCls}
          value={party.company}
          onChange={(e) => onChange({ ...party, company: e.target.value })}
          placeholder="Acme Corp, Inc."
        />
      </Field>
      <Field label="Signer name">
        <input
          className={inputCls}
          value={party.name}
          onChange={(e) => onChange({ ...party, name: e.target.value })}
          placeholder="Jane Smith"
        />
      </Field>
      <Field label="Signer title">
        <input
          className={inputCls}
          value={party.title}
          onChange={(e) => onChange({ ...party, title: e.target.value })}
          placeholder="CEO"
        />
      </Field>
      <Field label="Notice address (email or postal)">
        <input
          className={inputCls}
          value={party.address}
          onChange={(e) => onChange({ ...party, address: e.target.value })}
          placeholder="legal@acme.com"
        />
      </Field>
    </fieldset>
  );
}

export default function NdaBuilder({
  standardTermsRaw,
}: {
  standardTermsRaw: string;
}) {
  const [data, setData] = useState<NdaFormData>(defaultFormData);

  // Default the effective date to today; set after mount to avoid a
  // server/client hydration mismatch.
  useEffect(() => {
    const today = new Date();
    const iso = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, "0"),
      String(today.getDate()).padStart(2, "0"),
    ].join("-");
    setData((d) => (d.effectiveDate ? d : { ...d, effectiveDate: iso }));
  }, []);

  const set = <K extends keyof NdaFormData>(key: K, value: NdaFormData[K]) =>
    setData((d) => ({ ...d, [key]: value }));

  const markdown = useMemo(
    () => buildFullDocument(data, standardTermsRaw),
    [data, standardTermsRaw]
  );
  const html = useMemo(
    () => marked.parse(markdown, { async: false, gfm: true }),
    [markdown]
  );

  const downloadMarkdown = () => {
    const blob = new Blob([markdown], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Mutual-NDA${data.effectiveDate ? `-${data.effectiveDate}` : ""}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex min-h-screen flex-col bg-zinc-100">
      <header className="no-print flex items-center justify-between border-b border-zinc-200 bg-white px-6 py-4">
        <div>
          <h1 className="text-lg font-bold text-zinc-900">
            Prelegal · Mutual NDA Generator
          </h1>
          <p className="text-xs text-zinc-500">
            Based on the Common Paper Mutual NDA (v1.0), CC BY 4.0
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={downloadMarkdown}
            className="rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-700 shadow-sm hover:bg-zinc-50"
          >
            Download Markdown
          </button>
          <button
            onClick={() => window.print()}
            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-500"
          >
            Download PDF
          </button>
        </div>
      </header>

      <main className="grid flex-1 gap-6 p-6 lg:grid-cols-[26rem_1fr]">
        <form
          className="no-print space-y-5 self-start rounded-xl border border-zinc-200 bg-white p-5 shadow-sm"
          onSubmit={(e) => e.preventDefault()}
        >
          <PartyFields
            legend="Party 1"
            party={data.party1}
            onChange={(p) => set("party1", p)}
          />
          <PartyFields
            legend="Party 2"
            party={data.party2}
            onChange={(p) => set("party2", p)}
          />

          <Field label="Purpose — how Confidential Information may be used">
            <textarea
              className={inputCls}
              rows={3}
              value={data.purpose}
              onChange={(e) => set("purpose", e.target.value)}
            />
          </Field>

          <Field label="Effective date">
            <input
              type="date"
              className={inputCls}
              value={data.effectiveDate}
              onChange={(e) => set("effectiveDate", e.target.value)}
            />
          </Field>

          <fieldset className="space-y-2">
            <legend className="text-xs font-medium text-zinc-600">
              MNDA term — the length of this MNDA
            </legend>
            <label className="flex items-center gap-2 text-sm text-zinc-800">
              <input
                type="radio"
                checked={data.mndaTermType === "fixed"}
                onChange={() => set("mndaTermType", "fixed")}
              />
              Expires
              <input
                type="number"
                min="1"
                className={`${inputCls} w-20`}
                value={data.mndaTermYears}
                onChange={(e) => set("mndaTermYears", e.target.value)}
                disabled={data.mndaTermType !== "fixed"}
              />
              year(s) from Effective Date
            </label>
            <label className="flex items-center gap-2 text-sm text-zinc-800">
              <input
                type="radio"
                checked={data.mndaTermType === "untilTerminated"}
                onChange={() => set("mndaTermType", "untilTerminated")}
              />
              Continues until terminated
            </label>
          </fieldset>

          <fieldset className="space-y-2">
            <legend className="text-xs font-medium text-zinc-600">
              Term of confidentiality — how long information is protected
            </legend>
            <label className="flex items-center gap-2 text-sm text-zinc-800">
              <input
                type="radio"
                checked={data.confidentialityType === "fixed"}
                onChange={() => set("confidentialityType", "fixed")}
              />
              <input
                type="number"
                min="1"
                className={`${inputCls} w-20`}
                value={data.confidentialityYears}
                onChange={(e) => set("confidentialityYears", e.target.value)}
                disabled={data.confidentialityType !== "fixed"}
              />
              year(s) from Effective Date
            </label>
            <label className="flex items-center gap-2 text-sm text-zinc-800">
              <input
                type="radio"
                checked={data.confidentialityType === "perpetuity"}
                onChange={() => set("confidentialityType", "perpetuity")}
              />
              In perpetuity
            </label>
          </fieldset>

          <Field label="Governing law (state)">
            <input
              className={inputCls}
              value={data.governingLaw}
              onChange={(e) => set("governingLaw", e.target.value)}
              placeholder="Delaware"
            />
          </Field>

          <Field label="Jurisdiction (city or county and state)">
            <input
              className={inputCls}
              value={data.jurisdiction}
              onChange={(e) => set("jurisdiction", e.target.value)}
              placeholder="New Castle, DE"
            />
          </Field>

          <Field label="MNDA modifications (optional)">
            <textarea
              className={inputCls}
              rows={2}
              value={data.modifications}
              onChange={(e) => set("modifications", e.target.value)}
              placeholder="None."
            />
          </Field>
        </form>

        <section className="preview-pane min-w-0">
          <article
            id="nda-document"
            className="nda-doc mx-auto max-w-3xl rounded-xl border border-zinc-200 bg-white p-10 shadow-sm"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </section>
      </main>
    </div>
  );
}
