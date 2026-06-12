import fs from "node:fs";
import path from "node:path";
import NdaBuilder from "../components/NdaBuilder";

export default function Home() {
  // The template dataset lives at the repo root (see PREV-1 / catalog.json).
  const standardTermsRaw = fs.readFileSync(
    path.join(process.cwd(), "..", "templates", "Mutual-NDA.md"),
    "utf8"
  );
  return <NdaBuilder standardTermsRaw={standardTermsRaw} />;
}
