import { Color } from 'three';

/** Colours come from the CSS tokens so the 3D scene never hard-codes a hex value. (Lives apart from support.tsx so the main bundle stays three-free.) */
export const cssColor = (name: string) =>
  new Color(getComputedStyle(document.documentElement).getPropertyValue(name).trim() || '#ffffff');
