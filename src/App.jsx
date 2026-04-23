import { useEffect, useState } from "react";
import { db } from "./firebase.js";
import {
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  Timestamp,
} from "firebase/firestore";
import "./App.css";

export default function App() {
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [newBooking, setNewBooking] = useState({
    roomId: "",
    roomName: "",
    userName: "Ivan",
    startAt: "",
    endAt: "",
  });

  // Функция для красивого разбора даты
  const formatDate = (ts) => {
    const date = ts.toDate();
    return {
      year: date.getFullYear(),
      month: date.toLocaleString("ru-RU", { month: "long" }),
      day: date.getDate(),
      time: date.toLocaleTimeString("ru-RU", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
  };

  const fetchData = async () => {
    try {
      const roomsSnap = await getDocs(collection(db, "rooms"));
      setRooms(roomsSnap.docs.map((doc) => ({ id: doc.id, ...doc.data() })));

      const bookingsSnap = await getDocs(
        query(collection(db, "bookings"), orderBy("startAt", "asc")),
      );
      setBookings(
        bookingsSnap.docs.map((doc) => ({ id: doc.id, ...doc.data() })),
      );
    } catch (e) {
      console.error("Ошибка загрузки:", e);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const getAvailableRooms = (start, end) => {
    if (!start || !end) return rooms.filter((r) => r.active);
    const s = new Date(start).getTime();
    const e = new Date(end).getTime();

    return rooms.filter((room) => {
      if (!room.active) return false;
      const hasOverlap = bookings.some((b) => {
        if (b.roomId !== room.id || b.status !== "active") return false;
        const bStart = b.startAt.seconds * 1000;
        const bEnd = b.endAt.seconds * 1000;
        return s < bEnd && e > bStart;
      });
      return !hasOverlap;
    });
  };

  const createBooking = async () => {
    const { roomId, startAt, endAt, roomName, userName } = newBooking;
    if (!roomId || !startAt || !endAt) return alert("Заполни всё!");

    const startDate = new Date(startAt);
    const endDate = new Date(endAt);

    if (endDate <= startDate) {
      return alert("Ошибка: Время конца должно быть позже начала!");
    }

    const available = getAvailableRooms(startAt, endAt);
    if (!available.find((r) => r.id === roomId)) {
      return alert("Это время уже занято!");
    }

    try {
      await addDoc(collection(db, "bookings"), {
        roomId,
        roomName,
        userName,
        startAt: Timestamp.fromDate(startDate),
        endAt: Timestamp.fromDate(endDate),
        status: "active",
      });
      alert("Успешно забронировано!");
      setNewBooking({ ...newBooking, startAt: "", endAt: "", roomId: "" });
      fetchData();
    } catch (error) {
      alert("Ошибка БД");
    }
  };

  const freeRooms = getAvailableRooms(newBooking.startAt, newBooking.endAt);

  return (
    <div className="container">
      <h1>🏢 Все помещения</h1>
      <div className="grid">
        {rooms.map((room) => (
          <div key={room.id} className="card">
            <h3>{room.name}</h3>
            <p>
              👥 {room.capacity} мест | Этаж: {room.floor}
            </p>
            <span style={{ color: room.active ? "#03dac6" : "#cf6679" }}>
              {room.active ? "● Активна" : "● Недоступна"}
            </span>
          </div>
        ))}
      </div>

      <div className="booking-form">
        <h2>📅 Создать бронь</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <label>Начало:</label>
          <input
            type="datetime-local"
            value={newBooking.startAt}
            onChange={(e) =>
              setNewBooking({ ...newBooking, startAt: e.target.value })
            }
          />
          <label>Конец:</label>
          <input
            type="datetime-local"
            value={newBooking.endAt}
            onChange={(e) =>
              setNewBooking({ ...newBooking, endAt: e.target.value })
            }
          />
        </div>

        <h3 style={{ marginTop: "20px" }}>Выбор комнаты:</h3>
        <select
          value={newBooking.roomId}
          onChange={(e) => {
            const r = rooms.find((room) => room.id === e.target.value);
            setNewBooking({ ...newBooking, roomId: r.id, roomName: r.name });
          }}
        >
          <option value="">-- Свободные комнаты --</option>
          {freeRooms.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name} (этаж {r.floor})
            </option>
          ))}
        </select>

        <button onClick={createBooking} disabled={!newBooking.roomId}>
          Забронировать
        </button>
      </div>

      <h2 style={{ marginTop: "40px" }}>📋 Активные бронирования</h2>
      <div className="grid">
        {bookings.map((b) => {
          const start = formatDate(b.startAt);
          const end = formatDate(b.endAt);
          return (
            <div
              key={b.id}
              className="booking-item card"
              style={{ borderLeft: "4px solid #bb86fc" }}
            >
              <strong style={{ fontSize: "1.2em", color: "#bb86fc" }}>
                {b.roomName}
              </strong>
              <p style={{ margin: "5px 0", color: "#03dac6" }}>
                👤 {b.userName}
              </p>

              <div
                className="date-details"
                style={{ fontSize: "0.9em", color: "#ccc" }}
              >
                <div style={{ marginBottom: "5px" }}>
                  <strong>Дата:</strong> {start.day} {start.month} {start.year}{" "}
                  г.
                </div>
                <div>
                  <strong>Время:</strong> {start.time} — {end.time}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
