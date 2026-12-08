-- CreateEnum
CREATE TYPE "HouseholdType" AS ENUM ('SOLO', 'DUO', 'FAMILY');

-- CreateEnum
CREATE TYPE "WeekStart" AS ENUM ('MONDAY', 'SUNDAY');

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "avatarColor" TEXT,
ADD COLUMN     "avatarEmoji" TEXT,
ADD COLUMN     "avatarUrl" TEXT,
ADD COLUMN     "displayName" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "hiddenMealTypes" "MealType"[] DEFAULT ARRAY[]::"MealType"[],
ADD COLUMN     "householdSize" INTEGER NOT NULL DEFAULT 2,
ADD COLUMN     "householdType" "HouseholdType" NOT NULL DEFAULT 'DUO',
ADD COLUMN     "weekStartsOn" "WeekStart" NOT NULL DEFAULT 'MONDAY';

-- Les comptes existants reçoivent le début de leur email comme pseudo, puis la colonne
-- redevient obligatoire sans valeur par défaut (le pseudo est saisi à l'inscription).
UPDATE "User" SET "displayName" = split_part("email", '@', 1);
ALTER TABLE "User" ALTER COLUMN "displayName" DROP DEFAULT;
