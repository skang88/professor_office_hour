"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Calendar,
  Clock,
  Search,
  RefreshCw,
  Plus,
  Edit3,
  CheckCircle2,
  UserCheck,
} from "lucide-react";
import {
  CONSULTATION_DATES,
  TIME_SLOTS,
  Reservation,
} from "@/lib/schedule";
import BookingModal from "./BookingModal";

export default function ReservationBoard() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState(CONSULTATION_DATES[0].date);
  const [selectedTime, setSelectedTime] = useState(TIME_SLOTS[0].time);
  const [editingReservation, setEditingReservation] =
    useState<Reservation | null>(null);

  const fetchReservations = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    try {
      const res = await fetch("/api/reservations", {
        cache: "no-store",
        signal: controller.signal,
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setLoadError(
          data?.error || "예약 목록을 불러오지 못했습니다. 다시 시도해 주세요."
        );
        return;
      }
      const data = await res.json();
      setReservations(data.reservations || []);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        setLoadError("서버 응답이 지연되고 있습니다. 잠시 후 다시 시도해 주세요.");
      } else {
        setLoadError("네트워크 오류가 발생했습니다. 연결 상태를 확인해 주세요.");
      }
      console.error("Failed to load reservations:", err);
    } finally {
      clearTimeout(timeoutId);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReservations();
  }, [fetchReservations]);

  const openNewBooking = (date: string, time: string) => {
    setEditingReservation(null);
    setSelectedDate(date);
    setSelectedTime(time);
    setModalOpen(true);
  };

  const openEditBooking = (reservation: Reservation) => {
    setEditingReservation(reservation);
    setSelectedDate(reservation.date);
    setSelectedTime(reservation.time);
    setModalOpen(true);
  };

  const totalSlots = CONSULTATION_DATES.length * TIME_SLOTS.length;
  const bookedCount = reservations.length;
  const remainingCount = Math.max(0, totalSlots - bookedCount);

  const trimmedQuery = searchQuery.trim().toLowerCase();
  const matchedReservations = trimmedQuery
    ? reservations.filter((r) =>
        r.studentName.toLowerCase().includes(trimmedQuery)
      )
    : [];

  return (
    <div className="min-h-screen pb-16">
      {/* 상단 헤더 */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 py-4 sm:py-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 mb-1.5">
                <Calendar className="w-3.5 h-3.5" />
                12월 학위논문 및 논문 상담
              </span>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                이동규 교수님 1:1 상담 시간 예약
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1 break-keep">
                저녁 8시 이후 1:1 상담 · 희망 시간대를 눌러 예약하세요.
                <span className="block text-slate-400 mt-0.5">
                  (실제 진행 시간은 상황에 따라 변동될 수 있습니다.)
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={fetchReservations}
              disabled={loading}
              className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 active:bg-slate-100 transition-colors shrink-0 touch-manipulation"
              title="새로고침"
              aria-label="새로고침"
            >
              <RefreshCw
                className={`w-4 h-4 ${loading ? "animate-spin text-indigo-600" : ""}`}
              />
            </button>
          </div>

          {/* 현황 및 이름 검색 */}
          <div className="mt-4 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-xs sm:text-sm">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 font-medium">
                <UserCheck className="w-4 h-4 text-indigo-600" />
                예약 완료 <strong className="text-slate-900">{bookedCount}</strong>명
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                잔여 <strong className="text-emerald-900">{remainingCount}</strong>자리
              </span>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="내 예약 찾기 (이름 검색)"
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* 검색 결과 배너 */}
          {trimmedQuery && (
            <div className="mt-3 p-3 rounded-xl bg-indigo-50 border border-indigo-100">
              {matchedReservations.length > 0 ? (
                <div className="flex flex-col gap-2">
                  <p className="text-xs font-semibold text-indigo-800">
                    &ldquo;{searchQuery}&rdquo; 검색 결과 ({matchedReservations.length}건)
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {matchedReservations.map((r) => {
                      const dateObj = CONSULTATION_DATES.find(
                        (d) => d.date === r.date
                      );
                      const slotObj = TIME_SLOTS.find((t) => t.time === r.time);
                      return (
                        <button
                          key={r._id}
                          type="button"
                          onClick={() => openEditBooking(r)}
                          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-indigo-200 text-xs sm:text-sm font-medium text-indigo-900 hover:bg-indigo-100/50 shadow-2xs"
                        >
                          <span>
                            {r.studentName} · {dateObj?.label}({dateObj?.dayOfWeek}){" "}
                            {slotObj?.label}
                          </span>
                          <Edit3 className="w-3.5 h-3.5 text-indigo-600" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <p className="text-xs text-indigo-700">
                  &ldquo;{searchQuery}&rdquo; 이름으로 예약된 내역이 없습니다.
                </p>
              )}
            </div>
          )}
        </div>
      </header>

      {/* 날짜별 타임슬롯 그리드 */}
      <main className="max-w-5xl mx-auto px-4 mt-6">
        {loadError && (
          <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 flex items-center justify-between gap-3">
            <p className="text-sm text-red-700 font-medium">{loadError}</p>
            <button
              type="button"
              onClick={fetchReservations}
              className="shrink-0 px-3 py-1.5 rounded-lg bg-white border border-red-200 text-xs font-semibold text-red-700 hover:bg-red-100/50 touch-manipulation"
            >
              다시 시도
            </button>
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {CONSULTATION_DATES.map((d) => {
            const dayReservations = reservations.filter((r) => r.date === d.date);
            const dayRemaining = TIME_SLOTS.length - dayReservations.length;

            return (
              <section
                key={d.date}
                className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden flex flex-col"
              >
                <div className="px-4 py-3.5 bg-slate-50/80 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-base font-bold text-slate-900">
                      {d.label}
                    </span>
                    <span className="px-2 py-0.5 rounded-md text-xs font-semibold bg-white border border-slate-200 text-slate-600">
                      {d.dayOfWeek}요일
                    </span>
                  </div>
                  <span
                    className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                      dayRemaining > 0
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {dayRemaining > 0 ? `${dayRemaining}자리 가능` : "마감"}
                  </span>
                </div>

                <div className="p-3 space-y-2.5 flex-1">
                  {TIME_SLOTS.map((slot) => {
                    const reservation = dayReservations.find(
                      (r) => r.time === slot.time
                    );

                    if (reservation) {
                      const isHighlighted =
                        trimmedQuery &&
                        reservation.studentName
                          .toLowerCase()
                          .includes(trimmedQuery);

                      return (
                        <button
                          key={slot.time}
                          type="button"
                          onClick={() => openEditBooking(reservation)}
                          className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between gap-2 group touch-manipulation ${
                            isHighlighted
                              ? "bg-indigo-50 border-indigo-400 ring-2 ring-indigo-200"
                              : "bg-slate-50/70 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40"
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                              <Clock className="w-3.5 h-3.5 text-slate-400" />
                              {slot.label}
                            </div>
                            <div className="mt-1 flex items-center gap-2 flex-wrap">
                              <span className="font-bold text-slate-900 text-sm sm:text-base">
                                {reservation.studentName}
                              </span>
                            </div>
                            {reservation.topic && (
                              <p className="text-xs text-slate-500 mt-1 truncate">
                                {reservation.topic}
                              </p>
                            )}
                          </div>
                          <span className="shrink-0 inline-flex items-center gap-1 text-xs font-medium text-slate-500 group-hover:text-indigo-600 px-2 py-1 rounded-lg bg-white border border-slate-200">
                            <Edit3 className="w-3.5 h-3.5" />
                            수정
                          </span>
                        </button>
                      );
                    }

                    return (
                      <button
                        key={slot.time}
                        type="button"
                        onClick={() => openNewBooking(d.date, slot.time)}
                        className="w-full p-3 rounded-xl border border-dashed border-slate-300 hover:border-indigo-500 hover:bg-indigo-50/50 active:bg-indigo-50 transition-all flex items-center justify-between group touch-manipulation"
                      >
                        <div className="flex items-center gap-2 text-sm font-medium text-slate-700 group-hover:text-indigo-700">
                          <Clock className="w-4 h-4 text-slate-400 group-hover:text-indigo-500" />
                          {slot.label}
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 bg-indigo-50 group-hover:bg-indigo-600 group-hover:text-white px-2.5 py-1 rounded-lg transition-colors">
                          <Plus className="w-3.5 h-3.5" />
                          예약하기
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </main>

      <BookingModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSuccess={fetchReservations}
        initialDate={selectedDate}
        initialTime={selectedTime}
        editingReservation={editingReservation}
        reservations={reservations}
      />
    </div>
  );
}
