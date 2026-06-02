export type LeaveType = 'vacation' | 'sick' | 'personal';
export type LeaveStatus = 'pending' | 'approved' | 'rejected';

export interface LeaveRequest {
  id: string;
  type: LeaveType;
  startDate: string;   // YYYY-MM-DD
  endDate: string;     // YYYY-MM-DD
  reason: string;
  status: LeaveStatus;
  createdAt: string;   // ISO datetime
  daysCount: number;
}

export interface PtoBalance {
  totalDays: number;
  usedDays: number;
}
