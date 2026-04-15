import React, { useState, useEffect } from "react";
import io from "socket.io-client";

const socket = io("http://192.168.181.212:5000");

function App() {
  const [connected, setConnected] = useState(false);
  const [roomId, setRoomId] = useState("");
  const [inRoom, setInRoom] = useState(false);
  const [sentence, setSentence] = useState("");
  const [input, setInput] = useState("");
  const [yourProgress, setYourProgress] = useState(0);
  const [opponentProgress, setOpponentProgress] = useState(0);
  const [countdown, setCountdown] = useState(null);
  const [winner, setWinner] = useState(null);
  const [showGame, setShowGame] = useState(false);

  useEffect(() => {
    socket.on("connect", () => {
      setConnected(true);
      console.log("✅ Connected to server");
    });

    socket.on("room-created", (id) => {
      setRoomId(id);
      setInRoom(true);
      alert(`Room created: ${id}`);
    });

    socket.on("room-joined", (id) => {
      setRoomId(id);
      setInRoom(true);
      alert(`Joined Room: ${id}`);
    });

    socket.on("error-message", (msg) => {
      alert(msg);
    });

    socket.on("player-joined", (users) => {
      console.log("Players:", users);
    });

    socket.on("countdown", (num) => {
      setCountdown(num);
      setShowGame(false);
    });

    socket.on("start-game", ({ sentence }) => {
      setSentence(sentence);
      setInput("");
      setCountdown(null);
      setYourProgress(0);
      setOpponentProgress(0);
      setShowGame(true);
      setWinner(null);
    });

    socket.on("opponent-progress", ({ progress }) => {
      setOpponentProgress(progress);
    });

    socket.on("game-over", ({ winner }) => {
      if (winner === socket.id) {
        setWinner("🎉 You Win!");
      } else {
        setWinner("💀 You Lost!");
      }
      setShowGame(false);
    });

    return () => {
      socket.off("connect");
      socket.off("room-created");
      socket.off("room-joined");
      socket.off("error-message");
      socket.off("player-joined");
      socket.off("countdown");
      socket.off("start-game");
      socket.off("opponent-progress");
      socket.off("game-over");
    };
  }, []);

  const createRoom = () => {
    socket.emit("create-room");
  };

  const joinRoom = () => {
    if (roomId.trim() !== "") {
      socket.emit("join-room", roomId.trim());
    } else {
      alert("Enter a valid Room ID");
    }
  };

  const handleTyping = (e) => {
    const value = e.target.value;
    setInput(value);

    const progress = Math.min((value.length / sentence.length) * 100, 100);
    setYourProgress(progress);

    socket.emit("typing-progress", {
      roomId,
      userId: socket.id,
      progress,
    });

    if (value === sentence) {
      socket.emit("typing-complete", {
        roomId,
        userId: socket.id,
      });
    }
  };

  return (
    <div
      style={{
        textAlign: "center",
        padding: "2rem",
        fontFamily: "Segoe UI, sans-serif",
        backgroundColor: "#f9f9f9",
        minHeight: "100vh",
      }}
    >
      <h1 style={{ fontSize: "2.5rem", color: "#333" }}>⌨️ Multiplayer Typing Game</h1>
      <p style={{ color: connected ? "green" : "red", fontWeight: "bold" }}>
        {connected ? "✅ Connected" : "❌ Connecting..."}
      </p>

      {!inRoom ? (
        <>
          <button
            onClick={createRoom}
            style={{
              padding: "10px 20px",
              margin: "10px",
              fontSize: "16px",
              cursor: "pointer",
              backgroundColor: "#4CAF50",
              color: "#fff",
              border: "none",
              borderRadius: "4px",
            }}
          >
            Create Room
          </button>
          <br />
          <input
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
            placeholder="Enter Room ID"
            style={{
              padding: "10px",
              fontSize: "16px",
              width: "200px",
              border: "1px solid #ccc",
              borderRadius: "4px",
              marginRight: "10px",
            }}
          />
          <button
            onClick={joinRoom}
            style={{
              padding: "10px 20px",
              fontSize: "16px",
              cursor: "pointer",
              backgroundColor: "#2196F3",
              color: "#fff",
              border: "none",
              borderRadius: "4px",
            }}
          >
            Join Room
          </button>
        </>
      ) : (
        <>
          <h3>Room ID: <span style={{ color: "#555" }}>{roomId}</span></h3>

          {countdown !== null && (
            <h2 style={{ color: "#ff9800" }}>⏳ Game starts in: {countdown}</h2>
          )}

          {showGame && (
            <>
              <p><strong>Type this sentence:</strong></p>
              <p style={{ fontSize: "18px", color: "#333" }}>{sentence}</p>
              <input
                type="text"
                value={input}
                onChange={handleTyping}
                style={{
                  width: "70%",
                  padding: "12px",
                  fontSize: "16px",
                  marginTop: "10px",
                  border: "1px solid #aaa",
                  borderRadius: "6px",
                }}
              />

              <div style={{ marginTop: "30px" }}>
                <p><strong>Your Progress</strong></p>
                <progress value={yourProgress} max="100" style={{ width: "50%" }}></progress>

                <p style={{ marginTop: "20px" }}><strong>Opponent's Progress</strong></p>
                <progress value={opponentProgress} max="100" style={{ width: "50%" }}></progress>
              </div>
            </>
          )}

          {winner && (
            <h2 style={{ marginTop: "30px", color: "#4CAF50", fontSize: "28px" }}>{winner}</h2>
          )}
        </>
      )}
    </div>
  );
}

export default App;