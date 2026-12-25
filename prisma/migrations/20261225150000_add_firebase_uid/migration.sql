-- Add Firebase UID to existing users.
ALTER TABLE "User"
ADD COLUMN "firebaseUid" TEXT;

-- Firebase UID must be unique when present.
CREATE UNIQUE INDEX "User_firebaseUid_key"
ON "User"("firebaseUid");