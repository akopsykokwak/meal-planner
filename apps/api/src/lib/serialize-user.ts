import type { User } from '@prisma/client';

export function serializeUser(user: User) {
  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    avatar: {
      url: user.avatarUrl,
      emoji: user.avatarEmoji,
      color: user.avatarColor,
    },
    householdType: user.householdType,
    householdSize: user.householdSize,
    weekStartsOn: user.weekStartsOn,
    hiddenMealTypes: user.hiddenMealTypes,
    disabledNotifications: user.disabledNotifications,
  };
}
