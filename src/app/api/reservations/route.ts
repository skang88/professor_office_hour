import { NextRequest, NextResponse } from "next/server";
import { getDatabase } from "@/lib/mongodb";
import { isValidSlot } from "@/lib/schedule";

export async function GET() {
  try {
    const db = await getDatabase();
    const reservations = await db
      .collection("reservations")
      .find({})
      .sort({ date: 1, time: 1 })
      .toArray();

    const serialized = reservations.map((item) => ({
      ...item,
      _id: item._id.toString(),
    }));

    return NextResponse.json({ reservations: serialized });
  } catch (error) {
    console.error("Failed to fetch reservations:", error);
    return NextResponse.json(
      { error: "예약 목록을 불러오지 못했습니다." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const date = typeof body.date === "string" ? body.date.trim() : "";
    const time = typeof body.time === "string" ? body.time.trim() : "";
    const studentName =
      typeof body.studentName === "string" ? body.studentName.trim() : "";
    const topic = typeof body.topic === "string" ? body.topic.trim() : "";

    if (!isValidSlot(date, time)) {
      return NextResponse.json(
        { error: "유효하지 않은 날짜 또는 시간입니다." },
        { status: 400 }
      );
    }

    if (!studentName) {
      return NextResponse.json(
        { error: "이름을 입력해 주세요." },
        { status: 400 }
      );
    }

    const db = await getDatabase();
    const collection = db.collection("reservations");

    const existingSlot = await collection.findOne({ date, time });
    if (existingSlot) {
      return NextResponse.json(
        { error: "이미 예약된 시간입니다. 다른 시간을 선택해 주세요." },
        { status: 409 }
      );
    }

    const now = new Date().toISOString();
    const newReservation = {
      date,
      time,
      studentName,
      topic,
      createdAt: now,
      updatedAt: now,
    };

    const result = await collection.insertOne(newReservation);

    return NextResponse.json(
      {
        reservation: {
          ...newReservation,
          _id: result.insertedId.toString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Failed to create reservation:", error);
    return NextResponse.json(
      { error: "예약 저장 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
