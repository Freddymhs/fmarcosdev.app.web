// Copia pública de resume.json que usa el sitio si el API no responde.
// Lista cerrada de campos: este repo es público y el resume.json completo trae
// wishlist, proyectos sin publicar y teléfono, que no van acá.
import { readFileSync, writeFileSync } from "node:fs";

const DEFAULT_INPUT = "resume.json";
const DEFAULT_OUTPUT =
  "src/generate-resume-files-by-workflow/resume-fallback.json";

const BASICS_FIELDS = ["name", "label", "image", "email", "url", "summary", "location", "profiles"];
const WORK_FIELDS = ["name", "position", "startDate", "endDate", "summary", "highlights", "technologies"];
const PROJECT_FIELDS = [
  "name", "description", "startDate", "endDate", "url", "published", "type",
  "technologies", "githubUrl", "image", "features", "role", "complexity",
];
const SKILL_FIELDS = ["name", "level", "keywords"];
const CERTIFICATE_FIELDS = ["name", "issuer", "date", "url", "category"];
const EDUCATION_FIELDS = ["institution", "area", "studyType", "startDate", "endDate"];

const pick = (source, fields) =>
  Object.fromEntries(
    fields.filter((field) => field in source).map((field) => [field, source[field]]),
  );
const pickAll = (items = [], fields) => items.map((item) => pick(item, fields));

const buildFallback = (resume) => ({
  basics: pick(resume.basics, BASICS_FIELDS),
  work: pickAll(resume.work, WORK_FIELDS),
  projects: pickAll(
    resume.projects.filter((project) => project.published === true),
    PROJECT_FIELDS,
  ),
  skills: pickAll(resume.skills, SKILL_FIELDS),
  education: pickAll(resume.education, EDUCATION_FIELDS),
  certificates: pickAll(resume.certificates, CERTIFICATE_FIELDS),
  meta: { lastUpdated: resume.meta?.lastUpdated },
});

const [input = DEFAULT_INPUT, output = DEFAULT_OUTPUT] = process.argv.slice(2);
const fallback = buildFallback(JSON.parse(readFileSync(input, "utf-8")));

if (fallback.projects.length === 0 || fallback.work.length === 0) {
  console.error("❌ resume.json sin proyectos publicados o sin experiencia: no se escribe el respaldo");
  process.exit(1);
}

writeFileSync(output, `${JSON.stringify(fallback, null, 2)}\n`);
console.log(`✅ ${output}: ${fallback.projects.length} proyectos, ${fallback.work.length} trabajos`);
