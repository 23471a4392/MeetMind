export function formatWorkspaceTitle(baseTitle: string, unreadCount: number): string {
  return unreadCount > 0 ? `(${unreadCount}) ${baseTitle}` : baseTitle;
}
