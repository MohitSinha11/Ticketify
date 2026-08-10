import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import api from "../services/api";
import { getTicketDetails, getTicketQrCodeBlobUrl } from "../services/ticketService";

const EventCreationForm = ({ onSubmit, onCancel }) => {
  const [name, setName] = useState("");
  const [venue, setVenue] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [salesStart, setSalesStart] = useState("");
  const [salesEnd, setSalesEnd] = useState("");
  const [status, setStatus] = useState("PUBLISHED");
  const [ticketTypes, setTicketTypes] = useState([
    { name: "General Admission", price: 0, description: "", totalAvailable: 100 }
  ]);

  const addTicketType = () => {
    setTicketTypes([...ticketTypes, { name: "", price: 0, description: "", totalAvailable: 100 }]);
  };

  const removeTicketType = (index) => {
    setTicketTypes(ticketTypes.filter((_, idx) => idx !== index));
  };

  const handleTicketChange = (index, field, value) => {
    const updated = [...ticketTypes];
    updated[index][field] = value;
    setTicketTypes(updated);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !venue || !start || !end || !salesStart || !salesEnd) {
      alert("Please fill in all required fields.");
      return;
    }
    onSubmit({
      name,
      venue,
      start,
      end,
      status,
      salesStart,
      salesEnd,
      ticketTypes: ticketTypes.map(t => ({
        ...t,
        price: parseFloat(t.price) || 0,
        totalAvailable: t.totalAvailable ? parseInt(t.totalAvailable) : null
      }))
    });
  };

  return (
    <form onSubmit={handleSubmit} className="mt-3 p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3.5 text-left w-full max-w-full">
      <h4 className="text-sm font-extrabold text-white">Event Creation Wizard</h4>
      
      <div>
        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Event Name *</label>
        <input 
          type="text" 
          required 
          value={name} 
          onChange={(e) => setName(e.target.value)} 
          className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-indigo-500"
          placeholder="e.g. Rock Concert"
        />
      </div>

      <div>
        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Venue *</label>
        <input 
          type="text" 
          required 
          value={venue} 
          onChange={(e) => setVenue(e.target.value)} 
          className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-indigo-500"
          placeholder="e.g. Madison Square Garden"
        />
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Start Date/Time *</label>
          <input 
            type="datetime-local" 
            required 
            value={start} 
            onChange={(e) => setStart(e.target.value)} 
            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-indigo-500"
          />
        </div>
        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">End Date/Time *</label>
          <input 
            type="datetime-local" 
            required 
            value={end} 
            onChange={(e) => setEnd(e.target.value)} 
            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Sales Start *</label>
          <input 
            type="datetime-local" 
            required 
            value={salesStart} 
            onChange={(e) => setSalesStart(e.target.value)} 
            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-indigo-500"
          />
        </div>
        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Sales End *</label>
          <input 
            type="datetime-local" 
            required 
            value={salesEnd} 
            onChange={(e) => setSalesEnd(e.target.value)} 
            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Status</label>
          <select 
            value={status} 
            onChange={(e) => setStatus(e.target.value)} 
            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-indigo-500"
          >
            <option value="PUBLISHED">Published</option>
            <option value="DRAFT">Draft</option>
          </select>
        </div>
      </div>

      <div className="border-t border-slate-800 pt-3.5 space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Ticket Types</label>
          <button 
            type="button" 
            onClick={addTicketType}
            className="text-[10px] text-indigo-400 hover:text-indigo-300 font-bold"
          >
            + Add Type
          </button>
        </div>

        {ticketTypes.map((t, idx) => (
          <div key={idx} className="p-3 bg-slate-950 rounded-lg border border-slate-900 space-y-2.5 relative">
            {ticketTypes.length > 1 && (
              <button 
                type="button" 
                onClick={() => removeTicketType(idx)} 
                className="absolute top-2 right-2 text-red-500 hover:text-red-400 text-xs font-bold"
              >
                ✕
              </button>
            )}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <input 
                  type="text" 
                  required 
                  placeholder="Ticket Name (e.g. VIP)" 
                  value={t.name} 
                  onChange={(e) => handleTicketChange(idx, "name", e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-xs text-white"
                />
              </div>
              <div>
                <input 
                  type="number" 
                  required 
                  min="0"
                  step="0.01"
                  placeholder="Price (e.g. 49.99)" 
                  value={t.price} 
                  onChange={(e) => handleTicketChange(idx, "price", e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-xs text-white"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <input 
                  type="text" 
                  placeholder="Description" 
                  value={t.description} 
                  onChange={(e) => handleTicketChange(idx, "description", e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-xs text-white"
                />
              </div>
              <div>
                <input 
                  type="number" 
                  min="1"
                  placeholder="Quantity (e.g. 100)" 
                  value={t.totalAvailable} 
                  onChange={(e) => handleTicketChange(idx, "totalAvailable", e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-xs text-white"
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-2 border-t border-slate-800 pt-3">
        <button 
          type="submit" 
          className="flex-1 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold uppercase transition"
        >
          Create Event
        </button>
        <button 
          type="button" 
          onClick={onCancel}
          className="px-4 py-2 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-400 text-xs font-bold uppercase transition"
        >
          Cancel
        </button>
      </div>
    </form>
  );
};

const Chatbot = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // Wallet Modal overlay state
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState(null);

  // Auto-scroll to bottom of chat when messages update or assistant is loading
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Reset chatbot state and clean up entry pass URLs on authentication changes
  useEffect(() => {
    setMessages([]);
    setSelectedTicket(null);
    if (qrCodeUrl) {
      URL.revokeObjectURL(qrCodeUrl);
      setQrCodeUrl(null);
    }
  }, [isAuthenticated, user?.id]);

  // If chat is opened and messages are empty, load a greeting message
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([
        {
          role: "model",
          parts: [
            {
              text: `👋 Hi there! I'm your Ticketify Assistant.

Please select one of the action options below to interact with the platform:`,
            },
          ],
        },
      ]);
    }
  }, [isOpen, messages]);

  const handleQuickAction = (promptText) => {
    handleSend(promptText);
  };

  const handleSend = async (textToSend) => {
    if (!textToSend) return;
    const trimmed = textToSend.trim();
    if (!trimmed) return;

    // Append user message to local state
    const userMessage = {
      role: "user",
      parts: [{ text: trimmed }],
    };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setLoading(true);

    try {
      // Send chat history to backend endpoint /api/v1/chatbot
      const response = await api.post("/chatbot", { history: updatedMessages });

      if (response.data && response.data.history) {
        setMessages(response.data.history);
      }
    } catch (error) {
      console.error("Chatbot Error:", error);
      const errMsg = error.response?.data?.message || error.message || "Failed to communicate with backend chatbot.";
      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          parts: [
            {
              text: `⚠️ **Error:** ${errMsg}`,
            },
          ],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateEventOption = () => {
    // 1. Add user trigger message to chat history
    const userMsg = {
      role: "user",
      parts: [{ text: "Create a new event" }],
    };
    // 2. Add form element placeholder to chat history
    const formMsg = {
      role: "model",
      isForm: true,
      formType: "create_event",
      parts: [{ text: "Please fill out this form to generate the event:" }]
    };
    setMessages(prev => [...prev, userMsg, formMsg]);
  };

  const handleFormSubmit = async (formData, index) => {
    // Mark form as submitted in history so it won't render again
    setMessages(prev => prev.map((m, idx) => idx === index ? { ...m, submitted: true } : m));
    setLoading(true);

    // Format the payload containing raw JSON form inputs
    const payloadText = `create event: json: ${JSON.stringify(formData)}`;
    await handleSend(payloadText);
  };

  const handleOpenTicketPass = async (ticketId) => {
    setModalLoading(true);
    setSelectedTicket(null);
    if (qrCodeUrl) {
      URL.revokeObjectURL(qrCodeUrl);
      setQrCodeUrl(null);
    }

    try {
      // 1. Fetch full ticket details
      const detailsRes = await getTicketDetails(ticketId);
      setSelectedTicket(detailsRes.data);

      // 2. Fetch QR Code image as Blob URL
      const url = await getTicketQrCodeBlobUrl(ticketId);
      setQrCodeUrl(url);
    } catch (error) {
      console.error("Error loading ticket pass", error);
    } finally {
      setModalLoading(false);
    }
  };

  const handleCloseModal = () => {
    setSelectedTicket(null);
    if (qrCodeUrl) {
      URL.revokeObjectURL(qrCodeUrl);
      setQrCodeUrl(null);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatModalDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Helper parser to render text message segments (handles simple markdown bold & lists)
  const renderMessageText = (text) => {
    if (!text) return null;
    if (text.startsWith("create event: json: ")) {
      return (
        <p className="my-1 text-slate-300 text-sm leading-relaxed font-sans font-bold flex items-center gap-1.5">
          <span>🔨</span> Submitted Event Creation Form
        </p>
      );
    }

    return text.split("\n").map((line, idx) => {
      let content = line;
      const parts = [];
      let lastIndex = 0;
      let match;
      
      const simpleBoldRegex = /\*\*(.*?)\*\*/g;
      while ((match = simpleBoldRegex.exec(line)) !== null) {
        if (match.index > lastIndex) {
          parts.push(line.substring(lastIndex, match.index));
        }
        parts.push(
          <strong key={match.index} className="font-bold text-white">
            {match[1]}
          </strong>
        );
        lastIndex = simpleBoldRegex.lastIndex;
      }
      if (lastIndex < line.length) {
        parts.push(line.substring(lastIndex));
      }

      if (line.trim().startsWith("* ") || line.trim().startsWith("- ")) {
        return (
          <li key={idx} className="ml-4 list-disc text-slate-300 my-1 font-sans text-sm">
            {parts.length > 0 ? parts : line.trim().substring(2)}
          </li>
        );
      }

      return (
        <p key={idx} className="my-1 text-slate-300 text-sm leading-relaxed font-sans">
          {parts.length > 0 ? parts : line}
        </p>
      );
    });
  };

  // Renderer for custom structured data injected from tool outputs
  const renderFunctionBlock = (msg) => {
    const part = msg.parts?.find((p) => p.functionResponse);
    if (!part?.functionResponse) return null;

    const { name, response } = part.functionResponse;
    const output = response?.output;

    if (!output || output.error) {
      if (output?.error === "AUTH_REQUIRED") {
        return (
          <div className="mt-2.5 p-3.5 rounded-xl border border-red-500/30 bg-red-500/10 text-xs text-red-300">
            🔒 Authentication required. Please sign in to perform this action.
          </div>
        );
      }
      if (output?.error === "FORBIDDEN") {
        return (
          <div className="mt-2.5 p-3.5 rounded-xl border border-red-500/30 bg-red-500/10 text-xs text-red-300">
            🚫 Access denied. You must be an Event Organizer to run this action.
          </div>
        );
      }
      return null;
    }

    // 1. search_events rendering
    if (name === "search_events" && output.events) {
      if (output.events.length === 0) {
        return (
          <div className="mt-3 p-4 rounded-xl border border-slate-800 bg-slate-900 text-center text-xs text-slate-500">
            No upcoming events found at the moment.
          </div>
        );
      }
      return (
        <div className="mt-3 space-y-2.5">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Search Results:</p>
          {output.events.map((evt) => (
            <div
              key={evt.id}
              className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition flex flex-col justify-between"
            >
              <div>
                <h4 
                  onClick={() => {
                    navigate(`/events/${evt.id}`);
                    setIsOpen(false);
                  }}
                  className="text-sm font-bold text-white hover:text-indigo-400 cursor-pointer transition line-clamp-1 underline decoration-dotted"
                  title="Click to view details page"
                >
                  {evt.name}
                </h4>
                <div className="mt-1.5 flex flex-col gap-1 text-xs text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <span>📅</span>
                    <span>{formatDate(evt.start)}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span>📍</span>
                    <span className="line-clamp-1">{evt.venue}</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => handleQuickAction(`Show details for ${evt.name} (Event ID: ${evt.id})`)}
                className="mt-3 w-full py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold tracking-wide transition"
              >
                View Tickets & Details
              </button>
            </div>
          ))}
        </div>
      );
    }

    // 2. get_event_details rendering
    if (name === "get_event_details" && output.ticketTypes) {
      return (
        <div className="mt-3 p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
          <div>
            <h4 
              onClick={() => {
                navigate(`/events/${output.id}`);
                setIsOpen(false);
              }}
              className="text-sm font-extrabold text-white hover:text-indigo-400 cursor-pointer transition underline decoration-dotted"
              title="Click to view details page"
            >
              {output.name}
            </h4>
            <p className="text-xs text-slate-400 mt-1">📍 {output.venue}</p>
            <p className="text-xs text-slate-400">📅 {formatDate(output.start)}</p>
          </div>

          <div className="border-t border-slate-800 pt-3 space-y-2.5">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Available Ticket Types:</p>
            {output.ticketTypes.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No tickets available for this event.</p>
            ) : (
              output.ticketTypes.map((ticket) => (
                <div
                  key={ticket.id}
                  className="p-2.5 rounded-lg bg-slate-950 border border-slate-900 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white line-clamp-1">{ticket.name}</p>
                    <p className="text-[10px] text-slate-500 line-clamp-1">
                      {ticket.description || "Admission pass"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-black text-indigo-400">${ticket.price}</span>
                    <button
                      onClick={() =>
                        handleQuickAction(
                          `Please book one ${ticket.name} ticket for the event ${output.name} (Event ID: ${output.id}, Ticket Type ID: ${ticket.id})`
                        )
                      }
                      className="px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-bold uppercase transition"
                    >
                      Book
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      );
    }

    // 3. get_my_tickets rendering
    if (name === "get_my_tickets" && output.tickets) {
      return (
        <div className="mt-3 space-y-2.5">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Your Passes:</p>
          {output.tickets.length === 0 ? (
            <div className="p-4 rounded-xl border border-slate-800 bg-slate-900 text-center text-xs text-slate-500">
              You haven't bought any tickets yet.
            </div>
          ) : (
            output.tickets.map((t) => (
              <div
                key={t.id}
                onClick={() => handleOpenTicketPass(t.id)}
                className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-indigo-500 cursor-pointer hover:scale-[1.01] active:scale-[0.99] transition flex flex-col gap-2 shadow group"
              >
                <div className="flex items-start justify-between gap-1.5">
                  <h4 
                    onClick={(e) => {
                      e.stopPropagation(); // Prevent modal opening
                      if (t.event?.id) {
                        navigate(`/events/${t.event.id}`);
                        setIsOpen(false);
                      }
                    }}
                    className="text-xs font-bold text-white hover:text-indigo-400 cursor-pointer transition line-clamp-1 underline decoration-dotted"
                    title="Click to view details page"
                  >
                    {t.event?.name}
                  </h4>
                  <span
                    className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider shrink-0 ${
                      t.status === "PURCHASED" || t.status === "ACTIVE"
                        ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                        : "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                    }`}
                  >
                    {t.status}
                  </span>
                </div>
                <div className="text-[11px] text-slate-400">
                  <p>📍 {t.event?.venue}</p>
                  <p>🎫 {t.ticketType?.name} (${t.ticketType?.price})</p>
                </div>
                <div className="text-[10px] text-indigo-400 group-hover:text-indigo-300 font-bold border-t border-slate-800 pt-2 flex items-center justify-between">
                  <span>Click to view Entry Pass</span>
                  <span>➔</span>
                </div>
              </div>
            ))
          )}
        </div>
      );
    }

    // 4. create_event rendering
    if (name === "create_event" && output.success) {
      return (
        <div className="mt-3 p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-xs text-emerald-300">
          <p className="font-extrabold text-sm text-white">🎉 Event Generated!</p>
          <p className="mt-1">
            The event <strong>{output.name}</strong> was created successfully.
          </p>
          <p className="mt-2 text-[10px] text-slate-400 font-mono">ID: {output.eventId}</p>
        </div>
      );
    }

    // 5. book_ticket rendering
    if (name === "book_ticket" && output.success) {
      return (
        <div className="mt-3 p-4 rounded-xl border border-indigo-500/30 bg-indigo-500/10 text-xs text-indigo-300">
          <p className="font-extrabold text-sm text-white">🎉 Booking Confirmed!</p>
          <p className="mt-1">Your ticket has been booked successfully.</p>
          <button
            onClick={() => handleQuickAction("Show my tickets")}
            className="mt-3 w-full py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-bold uppercase tracking-wider transition"
          >
            Go to My Tickets
          </button>
        </div>
      );
    }

    return null;
  };

  const renderFooterOptions = () => {
    if (loading) {
      return (
        <div className="p-4 bg-slate-900 border-t border-slate-800/80 text-center text-xs text-slate-500 italic font-medium flex items-center justify-center gap-2">
          <div className="h-3.5 w-3.5 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
          Processing request...
        </div>
      );
    }

    const baseBtn = "w-full py-2.5 px-3 rounded-xl border font-bold text-xs transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-md select-none";

    // 1. ORGANIZER Options
    if (isAuthenticated && user?.role === "ORGANIZER") {
      return (
        <div className="p-3.5 bg-slate-900 border-t border-slate-800/80 flex flex-col gap-2">
          <button
            onClick={handleCreateEventOption}
            className={`${baseBtn} bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 border-emerald-500/30 text-white hover:scale-[1.01] active:scale-[0.99]`}
          >
            🔨 Auto-Create New Event
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleSend("View Current Events")}
              className={`${baseBtn} bg-slate-950 hover:bg-slate-800 border-slate-800 text-slate-300 hover:scale-[1.02] active:scale-[0.99]`}
            >
              📅 View Current Events
            </button>
            <button
              onClick={() => handleSend("My Booked Tickets")}
              className={`${baseBtn} bg-slate-950 hover:bg-slate-800 border-slate-800 text-slate-300 hover:scale-[1.02] active:scale-[0.99]`}
            >
              🎟️ My Booked Tickets
            </button>
          </div>
        </div>
      );
    }

    // 2. STAFF Options
    if (isAuthenticated && user?.role === "STAFF") {
      return (
        <div className="p-3.5 bg-slate-900 border-t border-slate-800/80 grid grid-cols-2 gap-2">
          <button
            onClick={() => handleSend("View Current Events")}
            className={`${baseBtn} bg-slate-950 hover:bg-slate-800 border-slate-800 text-slate-300 hover:scale-[1.02] active:scale-[0.99]`}
          >
            📅 View Current Events
          </button>
          <button
            onClick={() => handleSend("My Booked Tickets")}
            className={`${baseBtn} bg-slate-950 hover:bg-slate-800 border-slate-800 text-slate-300 hover:scale-[1.02] active:scale-[0.99]`}
          >
            🎟️ My Booked Tickets
          </button>
        </div>
      );
    }

    // 3. PURCHASER/USER Options
    if (isAuthenticated) {
      return (
        <div className="p-3.5 bg-slate-900 border-t border-slate-800/80 grid grid-cols-2 gap-2">
          <button
            onClick={() => handleSend("View Current Events")}
            className={`${baseBtn} bg-slate-950 hover:bg-slate-800 border-slate-800 text-slate-300 hover:scale-[1.02] active:scale-[0.99]`}
          >
            📅 View Current Events
          </button>
          <button
            onClick={() => handleSend("My Booked Tickets")}
            className={`${baseBtn} bg-indigo-600/20 hover:bg-indigo-600/40 border-indigo-500/30 text-indigo-300 hover:scale-[1.02] active:scale-[0.99]`}
          >
            🎟️ My Booked Tickets
          </button>
        </div>
      );
    }

    // 4. ANONYMOUS/GUEST Options
    return (
      <div className="p-3.5 bg-slate-900 border-t border-slate-800/80 grid grid-cols-2 gap-2">
        <button
          onClick={() => handleSend("View Current Events")}
          className={`${baseBtn} bg-slate-950 hover:bg-slate-800 border-slate-800 text-slate-300 hover:scale-[1.02] active:scale-[0.99]`}
        >
          📅 View Current Events
        </button>
        <button
          onClick={() => handleSend("Log In to View Tickets")}
          className={`${baseBtn} bg-slate-950/40 border-dashed border-slate-800/50 text-slate-500`}
        >
          🔒 Log In to View Tickets
        </button>
      </div>
    );
  };

  return (
    <>
      {/* Floating Chat Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-50 h-14 w-14 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 shadow-xl shadow-indigo-600/20 text-white flex items-center justify-center hover:scale-105 active:scale-95 transition-all duration-300 group"
        aria-label="Toggle AI Assistant"
      >
        <div className="relative">
          {/* Subtle pulsing background glow */}
          <div className="absolute inset-0 rounded-full bg-indigo-500/30 -m-1 animate-ping pointer-events-none" />
          <svg
            className="w-6 h-6 transition-transform duration-300 group-hover:rotate-12"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
            />
          </svg>
        </div>
      </button>

      {/* Slide-out Drawer UI */}
      <div
        className={`fixed right-6 bottom-24 z-50 w-[380px] max-w-[calc(100vw-32px)] h-[580px] max-h-[calc(100vh-120px)] rounded-2xl glass-panel shadow-2xl transition-all duration-300 transform origin-bottom-right flex flex-col overflow-hidden border border-slate-800/80 ${
          isOpen ? "scale-100 opacity-100 translate-y-0" : "scale-95 opacity-0 translate-y-4 pointer-events-none"
        }`}
      >
        {/* Header */}
        <div className="px-4 py-3.5 bg-slate-900 border-b border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <div>
              <h3 className="font-extrabold text-sm text-white tracking-wide">Ticketify Assistant</h3>
              <p className="text-[10px] text-slate-400">Helper Assistant</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
              title="Close chat"
            >
              <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Message Panel */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-950/20">
          {messages.map((msg, index) => {
            const textPart = msg.parts?.find((p) => p.text)?.text;
            const functionPart = msg.parts?.find((p) => p.functionCall || p.functionResponse);

            if (!textPart && !functionPart) return null;

            const isUser = msg.role === "user";

            return (
              <div key={index} className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}>
                <div className={`max-w-[95%] flex flex-col`}>
                  {textPart && (
                    <div
                      className={`px-4 py-3 rounded-2xl ${
                        isUser
                          ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-br-none self-end"
                          : "bg-slate-900 border border-slate-800 text-slate-100 rounded-bl-none shadow-md self-start"
                      }`}
                    >
                      {renderMessageText(textPart)}
                    </div>
                  )}

                  {!isUser && renderFunctionBlock(msg)}

                  {/* Render inline interactive Event Creation Form inside message history if not submitted */}
                  {msg.isForm && msg.formType === "create_event" && !msg.submitted && (
                    <EventCreationForm 
                      onSubmit={(data) => handleFormSubmit(data, index)} 
                      onCancel={() => setMessages(prev => prev.filter((_, idx) => idx !== index && idx !== index - 1))}
                    />
                  )}
                </div>
              </div>
            );
          })}

          {/* Typing/Thinking indicator */}
          {loading && (
            <div className="flex justify-start">
              <div className="px-4.5 py-3 rounded-2xl rounded-bl-none bg-slate-900 border border-slate-800 flex items-center gap-1.5 shadow-md">
                <div className="h-1.5 w-1.5 rounded-full bg-indigo-400 animate-bounce [animation-delay:-0.3s]" />
                <div className="h-1.5 w-1.5 rounded-full bg-indigo-400 animate-bounce [animation-delay:-0.15s]" />
                <div className="h-1.5 w-1.5 rounded-full bg-indigo-400 animate-bounce" />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Action Options Panel in Footer */}
        {renderFooterOptions()}
      </div>

      {/* Ticket Modal Loader Overlay */}
      {modalLoading && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/80 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-4 text-white">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent"></div>
            <p className="text-sm font-semibold tracking-wide text-slate-400">Decrypting Pass...</p>
          </div>
        </div>
      )}

      {/* Interactive Wallet Ticket Modal inside Chatbot overlay */}
      {selectedTicket && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/80 p-6 backdrop-blur-sm overflow-y-auto">
          <div className="relative my-auto w-full max-w-md overflow-hidden rounded-3xl border border-slate-800 bg-slate-900 shadow-2xl">
            {/* Top Close Button */}
            <button
              onClick={handleCloseModal}
              className="absolute top-4 right-4 rounded-full bg-slate-950/60 p-2 text-slate-400 hover:text-white transition z-10"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {/* Ticket Header Graphic Style */}
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-8 text-white relative">
              <span className="rounded bg-slate-950/30 px-2 py-0.5 text-xs font-bold uppercase tracking-wider">
                Event Entry Pass
              </span>
              <h2 className="mt-4 text-2xl font-black tracking-tight leading-tight line-clamp-2">
                {selectedTicket.eventName}
              </h2>
              <div className="mt-6 grid grid-cols-2 gap-4 text-xs font-bold uppercase tracking-wider text-indigo-200">
                <div>
                  <h4>Status</h4>
                  <span className="mt-1 inline-block rounded bg-white/20 px-2 py-0.5 text-[10px] text-white">
                    {selectedTicket.status}
                  </span>
                </div>
                <div>
                  <h4>Price</h4>
                  <span className="mt-1 block text-sm font-black text-white">
                    {selectedTicket.price === 0 ? "Free" : `$${selectedTicket.price?.toFixed(2)}`}
                  </span>
                </div>
              </div>
            </div>

            {/* Ticket Details & QR Code */}
            <div className="p-8 relative text-slate-200">
              {/* QR Container */}
              <div className="mt-2 flex flex-col items-center justify-center bg-white p-6 rounded-2xl shadow-inner">
                {qrCodeUrl ? (
                  <img
                    src={qrCodeUrl}
                    alt="Ticket QR Code"
                    className="h-48 w-48 object-contain"
                  />
                ) : (
                  <div className="flex h-48 w-48 items-center justify-center text-slate-400">
                    <span className="text-xs animate-pulse">Loading QR Code...</span>
                  </div>
                )}
                <span className="mt-4 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Scan at Entrance
                </span>
              </div>

              {/* Additional Details */}
              <div className="mt-8 space-y-4 border-t border-slate-800 pt-6 text-left">
                <div>
                  <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Venue</h4>
                  <p className="mt-1 text-sm font-semibold text-slate-300">{selectedTicket.eventVenue}</p>
                </div>
                <div>
                  <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Date & Time</h4>
                  <p className="mt-1 text-sm font-semibold text-slate-300">{formatModalDate(selectedTicket.eventStart)}</p>
                </div>
                {selectedTicket.description && (
                  <div>
                    <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Pass Details</h4>
                    <p className="mt-1 text-xs text-slate-400 leading-relaxed">{selectedTicket.description}</p>
                  </div>
                )}
                <div className="text-center pt-4">
                  <span className="text-[10px] font-bold uppercase text-slate-500 select-all font-mono">
                    Pass ID: {selectedTicket.id}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Chatbot;
