---
name: Clerk sign-in loading feedback
description: Preserve clear feedback while the Clerk UI initializes.
---

Show an explicit loading state while Clerk mounts the sign-in or sign-up form, and a visible retry path if initialization fails. Do not leave the auth card blank.

**Why:** the user reported a blank auth card; after adding loading and error feedback, they confirmed sign-in and account creation worked.

**How to apply:** Keep this feedback intact when changing the Clerk client bootstrap or login page.
