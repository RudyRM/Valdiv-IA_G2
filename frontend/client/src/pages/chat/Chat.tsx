import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  Flex,
  VStack,
  Button,
  useBreakpointValue,
  Box,
} from "@chakra-ui/react";
import { Toaster } from "../../components/ui/toaster";
import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import MessageList from "../../components/MessageList";
import MessageInput from "../../components/MessageInput";
import { FiMenu } from "react-icons/fi"; // Icono para el botón
import { v4 as uuid } from "uuid";

type ChatMsg = {
  id?: string;  
  role: "user" | "assistant";
  content: string;
  audioUrl?: string;      
  durationSec?: number;
};
// Definimos un tipo simple para la sesión
type ChatSession = {
  session_id: string;
  updated_at: string;
  messages: ChatMsg[];
  [key: string]: any; // Para otras propiedades como user_id, etc.
};

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4005";
const MAX_CHARS = parseInt(import.meta.env.VITE_MAX_CHARS || "5000");
const WELCOME_MESSAGE: ChatMsg = {
  role: "assistant",
  content: "¡Hola! 👋 Soy tu asistente, ¿en qué puedo ayudarte hoy?",
};

const Chat: React.FC = () => {
  const [selectedCategories, setSelectedCategories] = useState<string[]>(["Todo"]); const categories = ["Todo", "Movilidad", "Servicios Privados", "Salud", "Tramites", "Anuncios y Noticias", "Recreacion y Cultura", "Servicios Publicos", "Comercio"];
  // Estado de los mensajes de la sesión ACTIVA
  const [messages, setMessages] = useState<ChatMsg[]>([WELCOME_MESSAGE]);
  // Estado de TODAS las sesiones del usuario
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  // ID de la sesión activa. 'null' significa "Nuevo Chat"
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [isAudioProcessing, setIsAudioProcessing] = useState(false);
  const tempMsgIdRef = useRef<string | null>(null);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isColaborador, setIsColaborador] = useState<boolean | null>(null);


  // Estado del Sidebar (inicia abierto en desktop)
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Hook para detectar móvil
  const isMobile = useBreakpointValue({ base: true, md: false });

  // Efecto para cerrar el sidebar por defecto en la carga inicial de móvil
  const [initialLoad, setInitialLoad] = useState(true);
  useEffect(() => {
    if (initialLoad && isMobile) {
      setIsSidebarOpen(false);
      setInitialLoad(false);
    }
  }, [isMobile, initialLoad]);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const token = localStorage.getItem("token");

  const handleProcessingChange = useCallback((busy: boolean) => {
  setIsAudioProcessing(busy);

  if (busy) {
    // añade bubble "cargando" si no existe
    if (!tempMsgIdRef.current) {
      const id = uuid();
      tempMsgIdRef.current = id;
      setMessages(prev => [
        ...prev,
        {
          id,
          role: "assistant",
          content: "Transcribiendo audio…",
          loading: true,          // 👈 tu UI puede usar esta flag para renderizar un spinner
        } as ChatMsg
      ]);
    }
  } else {
    // quita el bubble temporal
    if (tempMsgIdRef.current) {
      const id = tempMsgIdRef.current;
      tempMsgIdRef.current = null;
      setMessages(prev => prev.filter(m => m.id !== id));
    }
  }
}, [setMessages]);

  // --- 🔹 Obtener email del usuario
  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      try {
        const user = JSON.parse(userData);
        setUserEmail(user?.email || null);
        setIsColaborador(user?.colaborador ?? false);


      } catch (error) {
        console.error("Error parseando 'user' de localStorage:", error);
      }
    }
  }, []);

  // --- 🔹 Scroll automático
  useEffect(() => {
    setTimeout(() => {
      if (messagesEndRef.current) {
        messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
        setTimeout(() => {
          const parent = messagesEndRef.current?.parentElement;
          if (parent) parent.scrollTop = parent.scrollHeight;
        }, 50);
      }
    }, 100);
  }, [messages]);

  // --- 🔹 Cargar historial de SESIONES
  useEffect(() => {
    if (!userEmail) return;

    const fetchSessions = async () => {
      try {
        const res = await fetch(`${API_URL}/api/chats`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (!res.ok) throw new Error("Error al cargar sesiones");

        const data = await res.json();

        const chatSessions: ChatSession[] = data.conversations || [];
        setSessions(chatSessions);

        setCurrentSessionId(null);
        setMessages([WELCOME_MESSAGE]);
      } catch (err) {
        console.error("Error al cargar chats:", err);
        setMessages([
          {
            role: "assistant",
            content: "⚠️ Error al cargar el historial de chats.",
          },
        ]);
      }
    };

    fetchSessions();
  }, [userEmail, token]); // Depende de userEmail y token

  const handleSend = async (prompt?: string) => {
    if (!userEmail) { alert("Error: no se ha identificado el usuario."); return; }

    // usa el parámetro si viene, si no el state
    const text = (prompt ?? input).trim();
    if (!text || isSending) return;

    // si el envío viene desde el textarea, limpiamos el state
    if (prompt === undefined) setInput("");

    setIsSending(true);
    setIsLoading(true);

    const isNewSession = currentSessionId === null;
    const sessionIdToUse = currentSessionId || `${userEmail}-${Date.now()}`;

    const userMessage: ChatMsg = { role: "user", content: text };
    setMessages((prev) => [...prev, userMessage]);

    try {
      await fetch(`${API_URL}/api/chats`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ session_id: sessionIdToUse, role: "user", content: text }),
      });

      const res = await fetch(`${API_URL}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          message: text,
          categories: selectedCategories?.includes("Todo") ? [] : selectedCategories,
        }),
      });

      const payloadText = await res.text();
      const data = payloadText ? JSON.parse(payloadText) : null;

      const assistantMessage: ChatMsg =
        !res.ok || data?.status === "error"
          ? { role: "assistant", content: `⚠️ ${data?.error || "Error desconocido"}` }
          : { role: "assistant", content: data?.reply || "(sin respuesta)" };

      setMessages((prev) => [...prev, assistantMessage]);

      await fetch(`${API_URL}/api/chats`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          session_id: sessionIdToUse,
          role: "assistant",
          content: assistantMessage.content,
        }),
      });

      if (isNewSession) {
        const newSession: ChatSession = {
          session_id: sessionIdToUse,
          updated_at: new Date().toISOString(),
          messages: [userMessage, assistantMessage],
          user_id: userEmail,
        };
        setSessions((prev) => [newSession, ...prev]);
        setCurrentSessionId(sessionIdToUse);
      } else {
        setSessions((prev) => {
          const updated = prev.find((s) => s.session_id === sessionIdToUse);
          if (updated) {
            updated.messages.push(userMessage, assistantMessage);
            updated.updated_at = new Date().toISOString();
          }
          const others = prev.filter((s) => s.session_id !== sessionIdToUse);
          return [updated, ...others].filter(Boolean) as ChatSession[];
        });
      }
    } catch {
      setMessages((p) => [...p, { role: "assistant", content: "⚠️ No se pudo conectar con el servidor." }]);
    } finally {
      setIsSending(false);
      setIsLoading(false);
    }
  };

  // --- handler para resultados de voz ---
  const handleVoiceResult = async (r: { text: string; audioUrl?: string; durationSec?: number }) => {
    const sessionIdToUse = currentSessionId || `${userEmail}-${Date.now()}`;

    // 1️⃣ Mostrar el mensaje del usuario con audio en el chat
    const userMsg: ChatMsg = {
      role: "user",
      content: r.text || "(audio)",
      audioUrl: r.audioUrl,
      durationSec: r.durationSec,
    };
    setMessages((prev) => [...prev, userMsg]);
    // 2️⃣ Guardarlo en backend
    try {
      await fetch(`${API_URL}/api/chats`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          session_id: sessionIdToUse,
          role: "user",
          content: userMsg.content,
          audioUrl: userMsg.audioUrl,
          durationSec: userMsg.durationSec,
        }),
      });
    } catch (e) {
      console.warn("Error guardando mensaje de audio", e);
    }

    // 3️⃣ Ahora pide la respuesta normal de la IA usando la transcripción
    await handleSend(r.text);
  };



  // --- 🔹 Enviar con Enter
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!isSending) handleSend();
    }
  };

  // --- 🔹 Handlers para el Sidebar
  const handleNewChat = () => {
    setCurrentSessionId(null);
    setMessages([WELCOME_MESSAGE]);
    // AÑADIDO: Cierra el sidebar en móvil
    if (isMobile) {
      setIsSidebarOpen(false);
    }
  };

  const handleSelectSession = (sessionId: string) => {
    const session = sessions.find((s) => s.session_id === sessionId);
    if (session) {
      setCurrentSessionId(sessionId);
      setMessages(session.messages || []);
      // AÑADIDO: Cierra el sidebar en móvil
      if (isMobile) {
        setIsSidebarOpen(false);
      }
    }
  };

  return (
    <Flex direction="row" h="100vh" position="relative" bg="white">
      {/* Botón flotante para ABRIR (solo en móvil y si está cerrado) */}
      {isMobile && !isSidebarOpen && (
        <Button
          onClick={() => setIsSidebarOpen(true)}
          position="absolute"
          top={4}
          left={4}
          zIndex={1050} // Encima del contenido, debajo del sidebar (1000)
          variant="outline"
          bg="white"
          boxShadow="md"
          borderRadius="full"
          p={0}
          w="44px"
          h="44px"
        >
          <FiMenu size={22} />
        </Button>
      )}

      {/* Overlay (fondo oscuro) para CERRAR (solo en móvil y si está abierto) */}
      {isMobile && isSidebarOpen && (
        <Box
          position="absolute"
          top={0}
          left={0}
          right={0}
          bottom={0}
          bg="blackAlpha.500" // Fondo oscuro semitransparente
          zIndex={900} // Debajo del sidebar (1000), encima del contenido
          onClick={() => setIsSidebarOpen(false)} // Cierra al hacer clic
        />
      )}

      <Sidebar
        isOpen={isSidebarOpen}
        toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        sessions={sessions}
        currentSessionId={currentSessionId}
        onNewChat={handleNewChat}
        onSelectSession={handleSelectSession}
        isMobile={isMobile} // Pasamos la prop 'isMobile'
        categories={categories} 
        selectedCategories={selectedCategories} 
        onChangeCategories={setSelectedCategories}
      />

      <Flex direction="column" flex="1" bg="white" w="100%" h="100%">
        <Toaster />
        <Header />

        {/* Contenedor principal de chat ajustado */}
        <VStack
          w={{ base: "100%", md: "70%" }} // Ancho responsivo
          mx="auto" // Centrado en desktop
          h="100%"
          flex="1" // Asegura que llene el espacio
          align="stretch"
          spacing={0} // Sin espacio entre MessageList y MessageInput
          overflow="hidden" // El overflow se maneja dentro de MessageList
        >
          {/* MessageList ahora es flexible y maneja su propio scroll */}
          <MessageList
            messages={messages}
            isLoading={isLoading}
            messagesEndRef={messagesEndRef}
          />

          {/* MessageInput se renderiza abajo. Ya tiene position:sticky */}
          <MessageInput
            input={input}
            setInput={setInput}
            handleSend={handleSend}
            handleKeyDown={handleKeyDown}
            isSending={isSending}
            maxChars={MAX_CHARS}
            onVoiceResult={handleVoiceResult}
            isAudioProcessing={isAudioProcessing}   // 👈 para deshabilitar la caja de texto
            onMicProcessingChange={handleProcessingChange} // 👈 forward para el recorder
          />
        </VStack>
      </Flex>
    </Flex>
  );
};

export default Chat;
