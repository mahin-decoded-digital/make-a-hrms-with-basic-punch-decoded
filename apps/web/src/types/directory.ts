export interface DirectoryPerson {
  id: string;
  name: string;
  role: string;
  department: string;
  reportsTo: string | null;  // id of manager, null for top-level
  initials: string;
  accentIndex: number;       // 0-4, maps to a palette slot for avatar color
}
