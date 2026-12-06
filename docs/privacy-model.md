# AMIGO privacy model

AMIGO supports everyday learning and independence. It is not a medical or diagnostic product. The product does not use hidden monitoring, location tracking, required camera recording, or automatic private-conversation sharing.

## Data boundaries

- A child is a profile, not an adult login. Parent access is represented by an active `ParentChildRelationship`.
- Specialist progress access requires an active `SpecialistChildAccess` with `canViewProgress`, and respects its expiration. Grants must be revocable.
- An `AchievementShare` is tied to one achievement and recipient. It does not open the full profile or activity history.
- Conversations are intentionally absent from the database schema. Future conversation storage requires a separate privacy decision.
- Wallet state is an auditable transaction ledger. Client input cannot set a balance.

## Current implementation limits

Authorization helper functions enforce relationship/grant checks, but the session adapter is unconfigured and returns `null`; protected endpoints therefore remain unavailable. The product demos show static example content and do not accept real child data. Authentication, consent UX, retention schedules, deletion/export workflows, incident response, and jurisdiction-specific legal review remain to be implemented before production use.

## Security expectations

Every server route that loads private data must authenticate a session, authorize the requested child ID, select only the fields needed for that view, validate input, and return generic errors for denied access. Never use a public route or client-side role check as the security boundary. Database and authentication secrets remain server-side.
