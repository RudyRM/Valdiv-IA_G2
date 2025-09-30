import React, { useState, useRef, useEffect } from "react";
import { Flex, VStack } from "@chakra-ui/react";

import { Toaster } from "../../components/ui/toaster";
import { Link } from "react-router-dom";

import Sidebar from "../../components/Sidebar";
import Header from "../../components/Header";
import MessageList from "../../components/MessageList";
import MessageInput from "../../components/MessageInput";


type ChatMsg = { role: "user" | "assistant"; content: string };

const API_URL = import.meta.env.VITE_API_URL;
const MAX_CHARS = parseInt(import.meta.env.VITE_MAX_CHARS);

const Chat: React.FC = () => {
  
  const [messages, setMessages] = useState<ChatMsg[]>([
    { role: "assistant", content: "¡Hola! 👋 Soy tu asistente, ¿en qué puedo ayudarte hoy?" },
  ]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  

// Scroll automático (hacia abajo) cuando se envian mensajes
  useEffect(() => {
    setTimeout(() => {
      if (messagesEndRef.current) {
        messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        
        // Hacer scroll extra para asegurar que llega al fondo
        setTimeout(() => {
          const parent = messagesEndRef.current?.parentElement;
          if (parent) {
            parent.scrollTop = parent.scrollHeight;
          }
        }, 50);
      }
    }, 100);
  }, [messages]);


const handleSend = async () => {
  const text = input.trim();
  if (!text || isSending) return;

  setInput("");
  setIsSending(true);
  setIsLoading(true);

  const userMessage: ChatMsg = { 
    role: "user", 
    content: `${text}` 
  };

  // Guardar mensaje del usuario en Mongo
  setMessages(prev => [...prev, userMessage]);

  /*
  try {
    await fetch(`http://localhost:4005/api/chats/matiasbernoulli@ejemplo.com`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        session_id: "matiasbernoulli@ejemplo.com",
        role: "user",
        content: text,
      }),
    });
  } catch (err) {
    console.error("Error guardando mensaje de usuario:", err);
  }*/

  // Enviar mensaje al backend para obtener respuesta
  try {
    const res = await fetch(`http://localhost:4005/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: text }),
    });

    let data: any = null;
    try {
      const payloadText = await res.text();
      data = payloadText ? JSON.parse(payloadText) : null;
    } catch {
      data = null;
    }

    let assistantMessage: ChatMsg; // Declarar antes del if

    if (!res.ok || data?.status === "error") {
      const msg =
        data?.error || (res.ok ? "Error desconocido" : `Error HTTP ${res.status}`);
      assistantMessage = { 
        role: "assistant", 
        content: `⚠️ ${msg}` 
      };
    } else {
      assistantMessage = { 
        role: "assistant", 
        content: data?.reply || "(sin respuesta)" 
      };
    }

    // Guardar respuesta del asistente en Mongo
    setMessages(prev => [...prev, assistantMessage]);
    /*
    try {
      await fetch(`http://localhost:4005/api/chats/matiasbernoulli@ejemplo.com`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session_id: "matiasbernoulli@ejemplo.com",
          role: "assistant",
          content: assistantMessage.content,
        }),
      });
    } catch (err) {
      console.error("Error guardando mensaje del asistente:", err);
    }
*/
  } catch (e: any) {
    const errorMsg: ChatMsg = { 
      role: "assistant", 
      content: "⚠️ No se pudo conectar con el servidor." 
    };
    setMessages(prev => [...prev, errorMsg]);
    /*
    try {
      await fetch(`http://localhost:4005/api/chats/matiasbernoulli@ejemplo.com`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session_id: "matiasbernoulli@ejemplo.com",
          role: "assistant",
          content: errorMsg.content,
        }),
      });
    } catch (err) {
      console.error("Error guardando mensaje de error del asistente:", err);
    }*/
  } finally {
    setIsSending(false);
    setIsLoading(false);
  }
};
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!isSending) handleSend();
    }
  };

    /*
  useEffect(() => {
    // Llamada a la API para obtener el historial
    const fetchChats = async () => {
      try {
        const res = await fetch(
          "http://localhost:4005/api/chats/matiasbernoulli@ejemplo.com"
        );
        const data = await res.json();

        // Extraer todos los mensajes de todas las conversaciones
        const chatMessages: ChatMsg[] = data.conversations.flatMap(
          (conv: any) => conv.messages
        );

        setMessages(chatMessages);
      } catch (err) {
        console.error("Error al cargar chats:", err);
        // fallback con mensaje inicial
        setMessages([
          {
            role: "assistant",
            content: "¡Hola! 👋 Ha ocurrido un error.",
          },
        ]);
      }
    };

    fetchChats();
  }, []);*/

  return (
    <Flex direction="row" h="100vh">
      <Sidebar
        isOpen={isSidebarOpen}
        toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        newChat={() => setMessages([])}
      />

      <Flex direction="column" flex="1" bg="white">
        <Toaster />
        <Header />

        <Flex flex="1" overflowY="auto" justifyContent="center">
          <VStack w="70%" p={2} align="stretch">
            <MessageList messages={messages} isLoading={isLoading} messagesEndRef={messagesEndRef} />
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
      </Flex>
    </Flex>
  );
};

export default Chat;
