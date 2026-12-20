import type { Resume } from "../types/resume";
import { fetchResumeOnce } from "./fetchResumeOnce";

const loadFallback = async (): Promise<Resume> => {
  const { default: fallback } = await import(
    "../generate-resume-files-by-workflow/resume-fallback.json"
  );
  return fallback;
};

export const loadResume = async (url: string): Promise<Resume> => {
  try {
    return await fetchResumeOnce(url);
  } catch (err) {
    console.error("API de resume sin respuesta, se usa la copia local:", err);
    return loadFallback();
  }
};
