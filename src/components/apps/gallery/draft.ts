import type { Element as PostcardElement } from "@/lib/schemas/postcard";

export const POSTCARD_DRAFT_KEY = "gallery-postcard-draft";

export interface PostcardDraft {
  elements: PostcardElement[];
  name: string;
  message: string;
  link: string;
}

export function emptyPostcardDraft(): PostcardDraft {
  return { elements: [], name: "", message: "", link: "" };
}

export function loadPostcardDraft(): PostcardDraft {
  if (typeof window === "undefined") {
    return emptyPostcardDraft();
  }
  try {
    const raw = window.localStorage.getItem(POSTCARD_DRAFT_KEY);
    if (!raw) {
      return emptyPostcardDraft();
    }
    const parsed = JSON.parse(raw) as Partial<PostcardDraft>;
    return {
      elements: Array.isArray(parsed.elements) ? parsed.elements : [],
      name: typeof parsed.name === "string" ? parsed.name : "",
      message: typeof parsed.message === "string" ? parsed.message : "",
      link: typeof parsed.link === "string" ? parsed.link : "",
    };
  } catch {
    return emptyPostcardDraft();
  }
}

/** Used by Paint's "Send as postcard" to hand a drawing to the Gallery app. */
export function savePostcardDraft(draft: PostcardDraft): void {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.setItem(POSTCARD_DRAFT_KEY, JSON.stringify(draft));
}
