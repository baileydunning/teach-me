/**
 * Inline script for <head>: applies saved display settings before first paint,
 * so a dark-mode visitor never sees a flash of the light theme. Kept in step
 * with applyToDocument in settings.ts. Not a client module, so the root layout
 * (a server component) can inline it.
 */
export const SETTINGS_STORAGE_KEY = "fyw-settings";

export const NO_FLASH_SCRIPT = `(function(){try{var s=JSON.parse(localStorage.getItem(${JSON.stringify(SETTINGS_STORAGE_KEY)})||"{}");var r=document.documentElement;var d=s.theme==="dark"||((!s.theme||s.theme==="system")&&matchMedia("(prefers-color-scheme: dark)").matches);r.dataset.theme=d?"dark":"light";r.dataset.textSize=s.textSize||"normal";r.dataset.contrast=s.contrast?"high":"normal";r.dataset.font=s.readableFont?"readable":"default";r.style.colorScheme=d?"dark":"light";}catch(e){}})();`;
