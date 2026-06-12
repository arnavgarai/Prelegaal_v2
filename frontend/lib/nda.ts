export interface PartyInfo {
  company: string;
  name: string;
  title: string;
  address: string;
}

export interface NdaFormData {
  purpose: string;
  effectiveDate: string; // YYYY-MM-DD from <input type="date">
  mndaTermType: "fixed" | "untilTerminated";
  mndaTermYears: string;
  confidentialityType: "fixed" | "perpetuity";
  confidentialityYears: string;
  governingLaw: string;
  jurisdiction: string;
  modifications: string;
  party1: PartyInfo;
  party2: PartyInfo;
}

export const emptyParty: PartyInfo = {
  company: "",
  name: "",
  title: "",
  address: "",
};

export const defaultFormData: NdaFormData = {
  purpose:
    "Evaluating whether to enter into a business relationship with the other party.",
  effectiveDate: "",
  mndaTermType: "fixed",
  mndaTermYears: "1",
  confidentialityType: "fixed",
  confidentialityYears: "1",
  governingLaw: "",
  jurisdiction: "",
  modifications: "",
  party1: { ...emptyParty },
  party2: { ...emptyParty },
};

const BLANK = "________";

function fill(value: string, placeholder = BLANK): string {
  return value.trim() || placeholder;
}

export function formatDate(isoDate: string): string {
  if (!isoDate) return BLANK;
  const date = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return BLANK;
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

function mndaTermText(data: NdaFormData): string {
  return data.mndaTermType === "fixed"
    ? `Expires **${fill(data.mndaTermYears)} year(s)** from Effective Date.`
    : "Continues until terminated in accordance with the terms of the MNDA.";
}

function confidentialityText(data: NdaFormData): string {
  return data.confidentialityType === "fixed"
    ? `**${fill(data.confidentialityYears)} year(s)** from Effective Date, but in the case of trade secrets until Confidential Information is no longer considered a trade secret under applicable laws.`
    : "In perpetuity.";
}

/**
 * Builds a filled-in Cover Page, mirroring the structure of
 * templates/Mutual-NDA-coverpage.md with the user's values substituted for
 * the bracketed defaults and the selected checkbox options inlined.
 */
export function buildCoverPage(data: NdaFormData): string {
  const date = formatDate(data.effectiveDate);
  const p1 = data.party1;
  const p2 = data.party2;
  return `# Mutual Non-Disclosure Agreement

## USING THIS MUTUAL NON-DISCLOSURE AGREEMENT

This Mutual Non-Disclosure Agreement (the “MNDA”) consists of: (1) this Cover Page (“**Cover Page**”) and (2) the Common Paper Mutual NDA Standard Terms Version 1.0 (“**Standard Terms**”) identical to those posted at [commonpaper.com/standards/mutual-nda/1.0](https://commonpaper.com/standards/mutual-nda/1.0). Any modifications of the Standard Terms should be made on the Cover Page, which will control over conflicts with the Standard Terms.

### Purpose

${fill(data.purpose)}

### Effective Date

**${date}**

### MNDA Term

${mndaTermText(data)}

### Term of Confidentiality

${confidentialityText(data)}

### Governing Law & Jurisdiction

Governing Law: **${fill(data.governingLaw)}**

Jurisdiction: **${fill(data.jurisdiction)}**

### MNDA Modifications

${fill(data.modifications, "None.")}

By signing this Cover Page, each party agrees to enter into this MNDA as of the Effective Date.

|| PARTY 1 | PARTY 2 |
|:--- | :----: | :----: |
| Signature | | |
| Print Name | ${fill(p1.name)} | ${fill(p2.name)} |
| Title | ${fill(p1.title)} | ${fill(p2.title)} |
| Company | ${fill(p1.company)} | ${fill(p2.company)} |
| Notice Address | ${fill(p1.address)} | ${fill(p2.address)} |
| Date | ${date} | ${date} |

Common Paper Mutual Non-Disclosure Agreement (Version 1.0) free to use under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).`;
}

/**
 * The Standard Terms are kept verbatim from templates/Mutual-NDA.md (they
 * legally incorporate the Cover Page definitions by reference); the
 * coverpage_link spans are converted to plain bold defined terms so they
 * render cleanly in both the preview and the downloaded markdown.
 */
export function fillStandardTerms(standardTermsRaw: string): string {
  return standardTermsRaw.replace(
    /<span class="coverpage_link">(.*?)<\/span>/g,
    "**$1**"
  );
}

export function buildFullDocument(
  data: NdaFormData,
  standardTermsRaw: string
): string {
  return `${buildCoverPage(data)}\n\n---\n\n${fillStandardTerms(standardTermsRaw)}\n`;
}
