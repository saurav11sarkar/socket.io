import { useEffect, useState } from "react";
import io from "socket.io-client";

const socket = io("http://localhost:5000");

interface ChatMessage {
  userName: string;
  message: string;
}

const App = () => {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [userName, setUserName] = useState("");

  useEffect(() => {
    // Listen for chat messages from server
    socket.on("chat message", (msg: ChatMessage) => {
      setMessages((prev) => [...prev, msg]);
    });

    // Cleanup to avoid duplicate listeners
    return () => {
      socket.off("chat message");
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || !userName.trim()) return;

    const newMsg: ChatMessage = { userName, message };
    socket.emit("chat message", newMsg);

    setMessage(""); // clear input only
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-gray-100">
      <h2 className="text-2xl font-bold text-center text-blue-500 mb-4">
        Chat App
      </h2>

      {/* Username input */}
      <input
        type="text"
        placeholder="Enter your name..."
        value={userName}
        onChange={(e) => setUserName(e.target.value)}
        className="mb-4 w-full max-w-md px-3 py-2 border border-gray-400 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
      />

      {/* Chat box */}
      <div className="border border-blue-500 rounded-xl w-full max-w-md h-60 p-3 mb-4 overflow-y-auto bg-white flex flex-col">
        {messages.length === 0 ? (
          <p className="text-gray-400 text-center">No messages yet...</p>
        ) : (
          messages.map((msg, idx) => (
            <div
              key={idx}
              className={`mb-2 p-2 rounded-lg max-w-[80%] ${
                msg.userName === userName
                  ? "bg-blue-500 text-white self-end ml-auto"
                  : "bg-gray-200 text-gray-800 self-start"
              }`}
            >
              <strong>{msg.userName}: </strong>
              {msg.message}
            </div>
          ))
        )}
      </div>

      {/* Input form */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 w-full max-w-md"
      >
        <input
          type="text"
          placeholder="Type your message..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="flex-1 rounded-md px-3 py-2 border border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
        <button
          type="submit"
          className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition"
        >
          Send
        </button>
      </form>
    </div>
  );
};

export default App;
