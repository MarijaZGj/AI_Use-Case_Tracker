# Spec for Screenshot Attachment

branch: claude/feature/screenshot-attachment

## Summary
Optional stretch goal. An employee can attach one screenshot to a use case, to show what the AI tool did. The image is stored privately: only the author and managers can view it. It follows `_plan/design.md` and must not break any of the required checks.

## Functional Requirements

**Attaching**
- The create and edit form has an optional field for one image.
- PNG, JPEG and WebP images up to 2 MB are accepted.
- The chosen image is previewed before saving.
- On an existing entry, the image can be replaced or removed.
- A use case can be saved without an image.

**Viewing**
- The author sees the image on their use case in My use cases.
- A manager sees it in Review.
- The image can be opened at full size.

**Security**
- Images are private: there is no public address that works without logging in.
- An employee can view, add, replace and delete only images of their own use cases.
- A manager can view any image, and cannot change another person's image.
- These rules are enforced by the storage itself, not only by the screens.

**Housekeeping**
- When a use case is deleted, its image is deleted too.

**Feedback**
- A file of the wrong type or too large is explained next to the field.
- If the image cannot be uploaded or shown, a plain message says so, and nothing typed is lost.

## Possible Edge Cases
- The upload fails after the use case was saved.
- Saving or removing an image on an `In use` entry.
- A replaced image must not stay behind in storage.
- A deletion that is only requested must keep the image until a manager confirms.
- A file whose name has spaces or unusual characters.
- A very wide or very tall image, especially on a phone.
- A page left open for a long time.

## Acceptance Criteria
- An employee can attach an image to their use case and see it.
- A manager sees that image in Review.
- Another employee cannot view it, even with its address.
- The image can be replaced and removed.
- Deleting the use case removes the image.
- Use cases without an image work as before.
- Everything is usable on a phone.
- Automated tests pass and the production build succeeds.

## Open Questions
- Does adding, replacing or removing the image of an `In use` entry send it back to `Testing`, like other edits? Yes, the manager should see what they approved.
- Are PNG, JPEG and WebP up to 2 MB right? Yes, this keeps within the free storage limit.

## Testing Guidelines
Create a test file(s) in the ./tests folder for the new feature and create meaningful tests for the following cases, without going too heavy:
- The form refuses a wrong file type and a file that is too large.
- Saving with and without an image.
- Removing an image.
- Against the real project: another employee cannot view or delete the image, a manager can view it, and a logged-out visitor cannot.
