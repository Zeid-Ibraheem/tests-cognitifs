// Appareil : enregistré avec chaque session (les temps ne se comparent que sur un même appareil).
import type { Device } from "./types";

export function detectPointer(): Device["pointer"] {
  if (typeof matchMedia !== "function") return "unknown";
  if (matchMedia("(pointer: coarse)").matches) return "coarse";
  if (matchMedia("(pointer: fine)").matches) return "fine";
  return "unknown";
}

export function defaultDeviceName(pointer: Device["pointer"]): string {
  return pointer === "coarse" ? "Téléphone" : "Ordinateur";
}

export function describeDevice(name: string): Device {
  return {
    name,
    pointer: detectPointer(),
    screen: `${screen.width}×${screen.height} @${devicePixelRatio}x`,
    userAgent: navigator.userAgent,
  };
}
