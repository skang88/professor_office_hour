import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDatabase } from "@/lib/mongodb";
import { isValidSlot } from "@/lib/schedule";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "올바르지 않은 예약 ID입니다." },
        { status: 400 }
      );
    }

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
    const objectId = new ObjectId(id);

    const existing = await collection.findOne({ _id: objectId });
    if (!existing) {
      return NextResponse.json(
        { error: "예약 내역을 찾을 수 없습니다." },
        { status: 404 }
      );
    }

    const conflict = await collection.findOne({
      date,
      time,
      _id: { $ne: objectId },
    });
    if (conflict) {
      return NextResponse.json(
        { error: "선택하신 시간은 이미 다른 학생이 예약했습니다." },
        { status: 409 }
      );
    }

    const updatedAt = new Date().toISOString();
    await collection.updateOne(
      { _id: objectId },
      {
        $set: {
          date,
          time,
          studentName,
          topic,
          updatedAt,
        },
      }
    );

    return NextResponse.json({
      reservation: {
        ...existing,
        _id: id,
        date,
        time,
        studentName,
        topic,
        updatedAt,
      },
    });
  } catch (error) {
    console.error("Failed to update reservation:", error);
    return NextResponse.json(
      { error: "예약 수정 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "올바르지 않은 예약 ID입니다." },
        { status: 400 }
      );
    }

    const db = await getDatabase();
    const result = await db
      .collection("reservations")
      .deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { error: "예약 내역을 찾을 수 없습니다." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete reservation:", error);
    return NextResponse.json(
      { error: "예약 취소 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
