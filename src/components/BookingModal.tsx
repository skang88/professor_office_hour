"use client";

import { useState, useEffect } from "react";
import { X, Calendar, Clock, User, MessageSquare, Trash2 } from "lucide-react";
import {
  CONSULTATION_DATES,
  TIME_SLOTS,
  STUDENT_SUGGESTIONS,
  Reservation,
} from "@/lib/schedule";

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialDate: string;
  initialTime: string;
  editingReservation: Reservation | null;
  reservations: Reservation[];
}

export default function BookingModal({
  isOpen,
  onClose,
  onSuccess,
  initialDate,
  initialTime,
  editingReservation,
  reservations,
}: BookingModalProps) {
  const [date, setDate] = useState(initialDate);
  const [time, setTime] = useState(initialTime);
  const [studentName, setStudentName] = useState("");
  const [topic, setTopic] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      if (editingReservation) {
        setDate(editingReservation.date);
        setTime(editingReservation.time);
        setStudentName(editingReservation.studentName);
        setTopic(editingReservation.topic || "");
      } else {
        setDate(initialDate);
        setTime(initialTime);
        setStudentName("");
        setTopic("");
      }
      setError("");
      setConfirmDelete(false);
    }
  }, [isOpen, initialDate, initialTime, editingReservation]);

  if (!isOpen) return null;

  const isSlotTakenByOther = (checkDate: string, checkTime: string) => {
    return reservations.some(
      (r) =>
        r.date === checkDate &&
        r.time === checkTime &&
        r._id !== editingReservation?._id
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim()) {
      setError("이름을 입력해 주세요.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const url = editingReservation
        ? `/api/reservations/${editingReservation._id}`
        : "/api/reservations";
      const method = editingReservation ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date,
          time,
          studentName: studentName.trim(),
          topic: topic.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "오류가 발생했습니다.");
        setSubmitting(false);
        return;
      }

      onSuccess();
      onClose();
    } catch {
      setError("네트워크 오류가 발생했습니다. 다시 시도해 주세요.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!editingReservation?._id) return;
    setSubmitting(true);
    setError("");

    try {
      const res = await fetch(`/api/reservations/${editingReservation._id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "예약 취소에 실패했습니다.");
        setSubmitting(false);
        return;
      }

      onSuccess();
      onClose();
    } catch {
      setError("네트워크 오류가 발생했습니다.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl shadow-xl border border-slate-200 max-h-[90dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 sticky top-0 bg-white z-10">
          <h2 className="text-lg font-bold text-slate-900">
            {editingReservation ? "상담 예약 수정" : "1:1 상담 예약하기"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 -mr-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors"
            aria-label="닫기"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
              {error}
            </div>
          )}

          {/* 날짜 선택 */}
          <div>
            <label className="flex items-center gap-1.5 text-sm font-semibold text-slate-700 mb-1.5">
              <Calendar className="w-4 h-4 text-indigo-600" />
              상담 날짜
            </label>
            <div className="grid grid-cols-3 gap-2">
              {CONSULTATION_DATES.map((d) => (
                <button
                  key={d.date}
                  type="button"
                  onClick={() => setDate(d.date)}
                  className={`py-2 px-2 rounded-xl text-xs sm:text-sm font-medium border transition-all ${
                    date === d.date
                      ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                      : "bg-white text-slate-700 border-slate-200 hover:border-indigo-300"
                  }`}
                >
                  {d.label} ({d.dayOfWeek})
                </button>
              ))}
            </div>
          </div>

          {/* 시간 선택 */}
          <div>
            <label className="flex items-center gap-1.5 text-sm font-semibold text-slate-700 mb-1.5">
              <Clock className="w-4 h-4 text-indigo-600" />
              희망 상담 시간
            </label>
            <div className="grid grid-cols-2 gap-2">
              {TIME_SLOTS.map((slot) => {
                const taken = isSlotTakenByOther(date, slot.time);
                return (
                  <button
                    key={slot.time}
                    type="button"
                    disabled={taken}
                    onClick={() => setTime(slot.time)}
                    className={`py-2.5 px-3 rounded-xl text-sm font-medium border transition-all text-center ${
                      taken
                        ? "bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed line-through"
                        : time === slot.time
                        ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                        : "bg-white text-slate-700 border-slate-200 hover:border-indigo-300"
                    }`}
                  >
                    {slot.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 이름 입력 */}
          <div>
            <label
              htmlFor="studentName"
              className="flex items-center gap-1.5 text-sm font-semibold text-slate-700 mb-1.5"
            >
              <User className="w-4 h-4 text-indigo-600" />
              이름 <span className="text-red-500">*</span>
            </label>
            <input
              id="studentName"
              type="text"
              list="student-suggestions"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              placeholder="본인 이름을 입력하세요 (예: 홍길동)"
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-base"
            />
            <datalist id="student-suggestions">
              {STUDENT_SUGGESTIONS.map((name) => (
                <option key={name} value={name} />
              ))}
            </datalist>
          </div>

          {/* 상담 내용 메모 (선택) */}
          <div>
            <label
              htmlFor="topic"
              className="flex items-center gap-1.5 text-sm font-semibold text-slate-700 mb-1.5"
            >
              <MessageSquare className="w-4 h-4 text-indigo-600" />
              상담 희망 내용 <span className="text-slate-400 font-normal text-xs">(선택)</span>
            </label>
            <textarea
              id="topic"
              rows={2}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="논문 주제나 상담하고 싶은 방향을 간단히 적어주세요."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm resize-none"
            />
          </div>

          {/* 하단 버튼 */}
          <div className="pt-2 flex flex-col gap-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-semibold text-base shadow-xs transition-colors disabled:opacity-50 touch-manipulation"
            >
              {submitting
                ? "처리 중..."
                : editingReservation
                ? "예약 수정 완료"
                : "예약 확정하기"}
            </button>

            {editingReservation && (
              <>
                {!confirmDelete ? (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    disabled={submitting}
                    className="w-full py-2.5 px-4 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 font-medium text-sm flex items-center justify-center gap-1.5 transition-colors touch-manipulation"
                  >
                    <Trash2 className="w-4 h-4" />
                    예약 취소하기
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="flex-1 py-2.5 px-3 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium text-sm"
                    >
                      돌아가기
                    </button>
                    <button
                      type="button"
                      onClick={handleDelete}
                      disabled={submitting}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-sm"
                    >
                      정말 취소
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
