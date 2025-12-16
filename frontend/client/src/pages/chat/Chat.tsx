import React, { useState, useRef, useEffect } from "react";
import {
  Flex,
  VStack,
  Button,
  useBreakpointValue,
  Box,
  useDisclosure,
} from "@chakra-ui/react";
import { Toaster } from "../../components/ui/toaster";
import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import MessageList from "../../components/MessageList";
import MessageInput from "../../components/MessageInput";
import { FiMenu } from "react-icons/fi"; // Icono para el botón
import { useNavigate } from "react-router-dom";
import FeedbackModal from "../../components/FeedbackModal";

type ChatMsg = { 
  role: "user" | "assistant"; 
  content: string;
  fuentes?: string[];
  _id?: string;          // Nuevo campo opcional
  feedback?: "like" | "dislike"; // Nuevo campo opcional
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
  // Estado de los mensajes de la sesión ACTIVA
  const [messages, setMessages] = useState<ChatMsg[]>([WELCOME_MESSAGE]);
  // Estado de TODAS las sesiones del usuario
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  // ID de la sesión activa. 'null' significa "Nuevo Chat"
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);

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

  const navigate = useNavigate()
  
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

    // --- 🔹 Enviar mensaje
  const MAX_CONTEXT_MESSAGES = 10; // Número máximo de mensajes a enviar como contexto

const handleSend = async () => {
    if (!userEmail) {
      alert("Error: no se ha identificado el usuario.");
      return;
    }

    const text = input.trim();
    if (!text || isSending) return;

    setInput("");
    setIsSending(true);
    setIsLoading(true);

    const isNewSession = currentSessionId === null;
    const sessionIdToUse = currentSessionId || `${userEmail}-${Date.now()}`;

    // 1. UI OPTIMISTA: Agregamos mensaje de usuario (Aún sin ID)
    const userMessage: ChatMsg = { role: "user", content: text };
    setMessages((prev) => [...prev, userMessage]);

    try {
      // ---------------------------------------------------------
      // PASO 1: Guardar mensaje del usuario en DB y RECUPERAR ID
      // ---------------------------------------------------------
      const saveUserResp = await fetch(`${API_URL}/api/chats`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          session_id: sessionIdToUse,
          role: "user",
          content: text,
        }),
      });

      const savedUserData = await saveUserResp.json();
      
      // ✅ CRÍTICO: Actualizamos el mensaje del usuario en el estado con su nuevo _id
      if (savedUserData?.data?._id) {
          setMessages((prev) => {
              const newMsgs = [...prev];
              // Buscamos el último mensaje de usuario y le pegamos el ID
              const lastUserMsgIndex = newMsgs.map(m => m.role).lastIndexOf('user');
              if (lastUserMsgIndex !== -1) {
                  newMsgs[lastUserMsgIndex] = { 
                      ...newMsgs[lastUserMsgIndex], 
                      _id: savedUserData.data._id 
                  };
              }
              return newMsgs;
          });
      }

      // ---------------------------------------------------------
      // PASO 2: Obtener respuesta del LLM
      // ---------------------------------------------------------
      const contextMessages = [...messages, userMessage].slice(-MAX_CONTEXT_MESSAGES);
      
      const res = await fetch(`${API_URL}/api/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ 
          message: text, 
          context: contextMessages 
        }),
      });

      const payloadText = await res.text();
      const data = payloadText ? JSON.parse(payloadText) : null;

      if (!res.ok || data?.status === "error") {
        navigate('/login'); // O manejar error
      }
      
      const assistantContent = (!res.ok || data?.status === "error") 
          ? `⚠️ ${data?.error || "Error desconocido"}` 
          : (data?.reply || "(sin respuesta)");

      const assistantMessage: ChatMsg = { 
          role: "assistant", 
          content: assistantContent,
          fuentes: data?.sources  || [] 
          // Nota: Aquí aún no tenemos el ID de la BDD para el asistente
      };
      
      setMessages((prev) => [...prev, assistantMessage]);

      // ---------------------------------------------------------
      // PASO 3: Guardar respuesta del asistente en DB y RECUPERAR ID
      // ---------------------------------------------------------
      const saveAsstResp = await fetch(`${API_URL}/api/chats`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          session_id: sessionIdToUse,
          role: "assistant",
          content: assistantMessage.content,
        }),
      });

      const savedAsstData = await saveAsstResp.json();

      // ✅ CRÍTICO: Actualizamos el mensaje del asistente con su _id
      if (savedAsstData?.data?._id) {
          setMessages((prev) => {
              const newMsgs = [...prev];
              // El último mensaje es el del asistente que acabamos de agregar
              const lastIndex = newMsgs.length - 1;
              if (lastIndex >= 0 && newMsgs[lastIndex].role === 'assistant') {
                  newMsgs[lastIndex] = { 
                      ...newMsgs[lastIndex], 
                      _id: savedAsstData.data._id 
                  };
              }
              return newMsgs;
          });
      }

      // ---------------------------------------------------------
      // Actualizar sesiones (Sidebar)
      // ---------------------------------------------------------
      if (isNewSession) {
        // Al crear sesión nueva, aseguramos que los mensajes tengan sus IDs si es posible
        // (Aunque para el sidebar solo importa el session_id y el preview)
        const newSession: ChatSession = {
          session_id: sessionIdToUse,
          updated_at: new Date().toISOString(),
          messages: [
              { ...userMessage, _id: savedUserData?.data?._id }, 
              { ...assistantMessage, _id: savedAsstData?.data?._id }
          ],
          user_id: userEmail,
        };
        setSessions((prev) => [newSession, ...prev]);
        setCurrentSessionId(sessionIdToUse);
      } else {
        setSessions((prev) => {
          const updatedSession = prev.find((s) => s.session_id === sessionIdToUse);
          if (updatedSession) {
            updatedSession.messages.push(userMessage, assistantMessage);
            updatedSession.updated_at = new Date().toISOString();
          }
          // Reordenar para que la actual suba al inicio
          const otherSessions = prev.filter((s) => s.session_id !== sessionIdToUse);
          return updatedSession ? [updatedSession, ...otherSessions] : prev;
        });
      }

    } catch (e) {
      console.error(e);
      const errorMsg: ChatMsg = {
        role: "assistant",
        content: "⚠️ No se pudo conectar con el servidor.",
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsSending(false);
      setIsLoading(false);
    }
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

  const { 
    open: isDislikeOpen,
    onOpen: onDislikeOpen, 
    onClose: onDislikeClose 
  } = useDisclosure();
  
  // Guardamos el índice o ID del mensaje que se está evaluando
  const [targetDislikeIndex, setTargetDislikeIndex] = useState<number | null>(null);

  // --- Lógica Principal de Feedback ---
  const handleFeedback = (index: number, type: "like" | "dislike") => {
    const msg = messages[index];
    if (!msg._id) return; // Validación de seguridad

    if (type === "like") {
      // SI ES LIKE: Enviamos directo (comportamiento rápido)
      updateFeedbackState(index, "like");
      sendFeedbackAPI(msg._id, "like");
    } else {
      // SI ES DISLIKE: Abrimos el modal y esperamos confirmación
      setTargetDislikeIndex(index);
      onDislikeOpen();
    }
  };

  // --- Función auxiliar para llamar a la API ---
  const sendFeedbackAPI = async (
    msgId: string, 
    rating: "like" | "dislike", 
    details?: { reason: string; comment: string }
  ) => {
    try {
      await fetch(`${API_URL}/api/messages/${msgId}/feedback`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ 
          rating,
          ...details // Esparce reason y comment si existen
        }),
      });
    } catch (error) {
      console.error("Error enviando feedback:", error);
    }
  };

  // --- Función auxiliar para actualizar UI (Optimistic) ---
  const updateFeedbackState = (index: number, type: "like" | "dislike") => {
    setMessages((prev) => {
      const newMsgs = [...prev];
      newMsgs[index] = { ...newMsgs[index], feedback: type };
      return newMsgs;
    });
  };

  // --- Handler cuando el usuario confirma el Dislike en el Modal ---
  const handleSubmitDislike = (reason: string, comment: string) => {
    if (targetDislikeIndex === null) return;

    const msg = messages[targetDislikeIndex];
    
    // 1. Actualizamos UI visualmente a "Dislike"
    updateFeedbackState(targetDislikeIndex, "dislike");

    // 2. Enviamos a la API con los detalles
    if (msg._id) {
      sendFeedbackAPI(msg._id, "dislike", { reason, comment });
    }

    // 3. Cerramos modal y limpiamos selección
    onDislikeClose();
    setTargetDislikeIndex(null);
  };

  // --- 🔹 NUEVA FUNCIÓN: Reintentar Respuesta
  const handleRetry = async (index: number) => {
    // Lógica para reintentar:
    // 1. Obtener el último mensaje del usuario (el prompt anterior al error o respuesta mala)
    // 2. Volver a llamar a handleSend o una lógica similar recortando el array de mensajes
    
    // Ejemplo simplificado:
    const assistantMsg = messages[index];
    if (assistantMsg.role !== 'assistant') return;

    // Borramos el mensaje del asistente actual para "reintentar"
    const newHistory = messages.slice(0, index);
    setMessages(newHistory);
    
    // Disparamos la lógica de reenvío (aquí necesitarías refactorizar handleSend 
    // para aceptar un input explícito o volver a tomar el último userMsg)
    const lastUserMsg = newHistory[newHistory.length - 1];
    if (lastUserMsg && lastUserMsg.role === 'user') {
       // Set input y trigger manual o llamar a una función sendMessage(content)
       setInput(lastUserMsg.content);
       // Nota: Esto pone el texto en el input, el usuario debe dar Enter de nuevo.
       // Para hacerlo automático, separa la lógica de `handleSend` del evento de UI.
    }
  };

return (
    <Flex direction="row" h="100vh" position="relative" bg="white">
      {isMobile && !isSidebarOpen && (
        <Button onClick={() => setIsSidebarOpen(true)} position="absolute" top={4} left={4} zIndex={1050} variant="outline" bg="white" boxShadow="md" borderRadius="full" p={0} w="44px" h="44px">
          <FiMenu size={22} />
        </Button>
      )}

      {isMobile && isSidebarOpen && (
        <Box position="absolute" top={0} left={0} right={0} bottom={0} bg="blackAlpha.500" zIndex={900} onClick={() => setIsSidebarOpen(false)} />
      )}

      <Sidebar
        isOpen={isSidebarOpen}
        toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        sessions={sessions}
        currentSessionId={currentSessionId}
        onNewChat={handleNewChat}
        onSelectSession={handleSelectSession}
        isMobile={isMobile}
      />

      <Flex direction="column" flex="1" bg="white" w="100%" h="100%">
        <Toaster />
        <Header />

        {/* 2. Contenedor del Chat */}
        <VStack
          w={{ base: "100%", md: "70%" }}
          mx="auto"
          h="100%"
          flex="1"
          align="stretch"
          spacing={0}
          overflow="hidden"
        >
          <MessageList
            messages={messages}
            isLoading={isLoading}
            messagesEndRef={messagesEndRef}
            onFeedback={handleFeedback}
            onRetry={handleRetry}
          />

          {/* ❌ ELIMINADO DE AQUÍ: El modal estorbaba el flujo flex */}

          <MessageInput
            input={input}
            setInput={setInput}
            handleSend={handleSend}
            handleKeyDown={handleKeyDown}
            isSending={isSending}
            maxChars={MAX_CHARS}
          />
        </VStack>
      </Flex>

      <FeedbackModal
        isOpen={isDislikeOpen}
        onClose={() => {
          onDislikeClose();
          setTargetDislikeIndex(null);
        }}
        onSubmit={handleSubmitDislike}
      />
      
    </Flex>
  );
};

export default Chat;