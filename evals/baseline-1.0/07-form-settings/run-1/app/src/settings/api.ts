// Placeholder backend: each call waits, then succeeds. Nothing is stored or deleted.
// Replace the bodies with real requests; reject to show the error message in the UI.

export type Profile = {
  name: string;
  email: string;
  bio: string;
  timezone: string;
};

export type Notifications = {
  comments: boolean;
  mentions: boolean;
  productNews: boolean;
  frequency: "instant" | "daily" | "weekly";
};

const delay = () => new Promise<void>((resolve) => setTimeout(resolve, 600));

export const saveProfile = async (_profile: Profile) => delay();
export const saveNotifications = async (_notifications: Notifications) => delay();
export const deleteAccount = async () => delay();
