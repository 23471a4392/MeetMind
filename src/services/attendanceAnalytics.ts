import type { Meeting } from '../types';

export interface AttendanceStats {
  totalTrackedParticipants: number;
  attendedCount: number;
  absentCount: number;
  attendanceRatePercent: number;
}

export function computeMeetingAttendanceStats(meetings: Meeting[]): AttendanceStats {
  let totalTrackedParticipants = 0;
  let attendedCount = 0;
  let absentCount = 0;

  for (const m of meetings) {
    if (!m.attendance) continue;
    for (const p of m.participants) {
      const status = m.attendance[p];
      if (!status) continue;
      totalTrackedParticipants += 1;
      if (status === 'Attended') attendedCount += 1;
      else if (status === 'Absent') absentCount += 1;
    }
  }

  return {
    totalTrackedParticipants,
    attendedCount,
    absentCount,
    attendanceRatePercent:
      totalTrackedParticipants > 0 ? Math.round((attendedCount / totalTrackedParticipants) * 100) : 0,
  };
}
