import { en, type MessageKey } from "@/lib/i18n/en";
import { ru } from "@/lib/i18n/ru";
import { kk } from "@/lib/i18n/kk";
import type { Locale } from "@/lib/i18n/config";

export type { MessageKey };
export const dictionaries: Record<Locale, Record<MessageKey, string>> = { en, ru, kk };
