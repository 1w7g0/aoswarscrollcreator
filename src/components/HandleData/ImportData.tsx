import React, { useRef } from "react";
import { AppDispatch, loadWarscroll, WARSCROLL_KEYS } from "../../store/store";
import { newSheet } from "./SheetLibrary";

/**
 * Loads a saved warscroll (JSON file or share link) into the store, replacing the current one completely:
 * any field the saved copy doesn't have goes back to its default instead of keeping the old value.
 */
export const applyWarscrollData = (dispatch: AppDispatch, data: unknown) => {
  if (!data || typeof data !== "object") throw new Error("Not a warscroll");
  const src = data as Record<string, unknown>;
  const payload: Partial<Record<(typeof WARSCROLL_KEYS)[number], object>> = {};
  for (const key of WARSCROLL_KEYS) {
    const part = src[key];
    if (part && typeof part === "object" && !Array.isArray(part)) payload[key] = part;
  }
  dispatch(loadWarscroll(payload));
};

export const ImportData = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const fileContent = e.target?.result as string;
        if (!fileContent) {
          console.error("File content is empty");
          return;
        }
        const data = JSON.parse(fileContent);
        if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("Not a warscroll");
        newSheet(data); // opens as its own sheet instead of overwriting the one being edited
      } catch (error) {
        console.error("Error parsing JSON:", error);
      } finally {
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    };
    reader.readAsText(file);
  };

  const importData = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  return { importData, fileInputRef, handleFileChange };
};
