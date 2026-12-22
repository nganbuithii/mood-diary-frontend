export const letterKeys = {
  all: ["letters"] as const,
  list: () => [...letterKeys.all, "list"] as const,
  opened: (id: string) => [...letterKeys.all, "opened", id] as const,
  sent: () => [...letterKeys.all, "sent"] as const,
  shared: (token: string) => [...letterKeys.all, "shared", token] as const,
  sharedOpened: (token: string) => [...letterKeys.all, "shared", token, "opened"] as const,
};
