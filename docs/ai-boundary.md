# Future Ami integration boundary

`src/lib/ai/provider.ts` defines a server-side contract for activity drafts. It has no provider implementation and makes no network calls. A future adapter should:

- receive only the minimum necessary goal and accessibility context;
- avoid identifiers and direct child profile data where possible;
- generate age-appropriate, accessible drafts, not authoritative advice;
- validate every provider response before display;
- surface uncertainty and adult-support requirements;
- never write coin transactions, grant permissions, or independently approve potentially risky tasks;
- avoid logging private prompts or responses by default.

Conversation storage and parent/specialist visibility require a separate product and privacy decision.
