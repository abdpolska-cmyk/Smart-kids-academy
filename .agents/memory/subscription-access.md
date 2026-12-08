---
name: Subscription access
description: Durable rule for trial and paid lesson access in Smart Kids Academy
---

Subscription eligibility is calculated by the API from persisted registration and expiry timestamps. The frontend should consume explicit active-access fields rather than infer access from a status string or its own clock.

**Why:** Trial expiry and paid expiry must behave consistently across devices, reloads, and sessions, and must not be bypassable by changing client state.

**How to apply:** When adding gated content, use the server response's active access state. Keep premium-only features separate from trial lesson access.