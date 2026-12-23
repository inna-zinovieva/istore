-- Admins are created by hand, so they do not need to confirm an address by email.
UPDATE "User" SET "emailVerified" = true WHERE "role" = 'admin';
