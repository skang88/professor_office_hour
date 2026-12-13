export interface ConsultationDate {
  date: string;
  label: string;
  dayOfWeek: string;
}

export interface TimeSlot {
  time: string;
  label: string;
}

export interface Reservation {
  _id?: string;
  date: string;
  time: string;
  studentName: string;
  topic?: string;
  createdAt: string;
  updatedAt: string;
}

export const CONSULTATION_DATES: ConsultationDate[] = [
  { date: "2026-12-19", label: "12월 19일", dayOfWeek: "토" },
  { date: "2026-12-20", label: "12월 20일", dayOfWeek: "일" },
  { date: "2026-12-26", label: "12월 26일", dayOfWeek: "토" },
  { date: "2026-12-27", label: "12월 27일", dayOfWeek: "일" },
  { date: "2026-12-30", label: "12월 30일", dayOfWeek: "수" },
];

export const TIME_SLOTS: TimeSlot[] = [
  { time: "20:00", label: "20:00 (저녁 8시)" },
  { time: "20:30", label: "20:30 (저녁 8시 30분)" },
  { time: "21:00", label: "21:00 (저녁 9시)" },
  { time: "21:30", label: "21:30 (저녁 9시 30분)" },
];

export const STUDENT_SUGGESTIONS = [
  "강석균",
  "김동욱",
  "김명용",
  "김민규",
  "김승환",
  "김정원",
  "김호윤",
  "백승창",
  "손성규",
  "신경희",
  "윤상필",
  "이정훈",
  "이현민",
  "조상래",
  "주성은",
  "천석봉",
  "최기원",
];

export function isValidSlot(date: string, time: string): boolean {
  return (
    CONSULTATION_DATES.some((d) => d.date === date) &&
    TIME_SLOTS.some((t) => t.time === time)
  );
}
