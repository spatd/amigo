/** Server-side provider boundary. No provider is configured; this intentionally cannot return a fake answer. */
export interface ActivityRequest {
  goal: string;
  ageBand?: "early" | "middle" | "teen";
  accessibilityNeeds?: string[];
  difficulty?: "gentle" | "steady" | "stretch";
}

export interface ActivityDraft {
  title: string;
  steps: string[];
  safetyNotes: string[];
  needsAdultSupport: boolean;
}

export interface AmiProvider {
  generateActivity(request: ActivityRequest): Promise<ActivityDraft>;
}

export class AmiProviderNotConfiguredError extends Error {
  constructor() {
    super("No AI provider is configured for AMIGO.");
    this.name = "AmiProviderNotConfiguredError";
  }
}

// Future implementations must validate output and cannot approve tasks or mutate wallet/permission data.
