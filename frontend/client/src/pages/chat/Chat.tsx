import React, { useState, useRef, useEffect } from "react";
import {
  Box,
  Button,
  Input,
  VStack,
  Text,
  Flex,
  Textarea,
  Spinner,
} from "@chakra-ui/react";
import { Toaster } from "../../components/ui/toaster";
import { Link } from "react-router-dom";

type ChatMsg = { role: "user" | "assistant"; content: string };

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4005";
const MAX_CHARS = parseInt(import.meta.env.VITE_MAX_CHARS || "500");

const Chat: React.FC = () => {
  const [messages, setMessages] = useState<ChatMsg[]>([
    { role: "assistant", content: "¡Hola! 👋 Soy tu asistente, ¿en qué puedo ayudarte hoy?" },
  ]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const saveMessage = async (role: "user" | "assistant", content: string) => {
    try {
      await fetch(`${API_URL}/api/chats/matiasbernoulli@ejemplo.com`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session_id: "matiasbernoulli@ejemplo.com",
          role,
          content,
        }),
      });
    } catch (err) {
      console.error(`Error guardando mensaje (${role}):`, err);
    }
  };

  const handleSend = async () => {
    const text = input.trim();
    if (!text || isSending) return;

    setInput("");
    setIsSending(true);
    setIsLoading(true);

    const userMessage: ChatMsg = { role: "user", content: text };
    setMessages(prev => [...prev, userMessage]);
    saveMessage("user", text);

    try {
      const res = await fetch(`${API_URL}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });

      const payloadText = await res.text();
      const data = payloadText ? JSON.parse(payloadText) : null;

      const assistantMessage: ChatMsg =
        !res.ok || data?.status === "error"
          ? { role: "assistant", content: `⚠️ ${data?.error || "Error desconocido"}` }
          : { role: "assistant", content: data?.reply || "(sin respuesta)" };

      setMessages(prev => [...prev, assistantMessage]);
      saveMessage("assistant", assistantMessage.content);
    } catch {
      const errorMsg: ChatMsg = {
        role: "assistant",
        content: "⚠️ No se pudo conectar con el servidor.",
      };
      setMessages(prev => [...prev, errorMsg]);
      saveMessage("assistant", errorMsg.content);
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

  useEffect(() => {
    const fetchChats = async () => {
      try {
        const res = await fetch(`${API_URL}/api/chats/matiasbernoulli@ejemplo.com`);
        const data = await res.json();

        const chatMessages: ChatMsg[] = data.conversations.flatMap(
          (conv: any) => conv.messages
        );

        setMessages(chatMessages);
      } catch (err) {
        console.error("Error al cargar chats:", err);
        setMessages([{ role: "assistant", content: "¡Hola! 👋 Ha ocurrido un error." }]);
      }
    };

    fetchChats();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <Flex direction="row" h="100vh">
      {/* Sidebar */}
      <VStack
        w={isSidebarOpen ? "250px" : "80px"}
        transition="width 0.3s"
        overflow="hidden"
        bg="gray.100"
        p={isSidebarOpen ? 4 : 2}
        spacing={3}
        align="center"
      >
        <Button as={Link} to="/" colorScheme="purple" bg="green">
          ⬅
        </Button>

        <Button bg="green" w="100%" size="sm" onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
          {isSidebarOpen ? "Cerrar" : "Abrir"}
        </Button>

        <Button bg="green" colorScheme="blue" w="100%" size="sm" onClick={() => setMessages([])}>
          Nuevo Chat
        </Button>

        <Button bg="green" w="100%" size="sm">
          Opción 3
        </Button>
      </VStack>

      {/* Área derecha */}
      <Flex direction="column" flex="1" bg="white">
        <Toaster />

        {/* Header */}
        <Box h="70px" borderBottom="1px solid" borderColor="gray.200" px={6} display="flex" alignItems="center" bg="gray.50">
          <Text fontSize="4xl" fontWeight="bold" color="green">
            ValdivIA
          </Text>
        </Box>

        {/* Chat */}
        <Box flex="1" overflowY="auto" display="flex" justifyContent="center">
          <Box w="70%" display="flex" flexDirection="column" p={4}>
            <VStack align="stretch" spacing={4} flex="1">
              {messages.map((msg, idx) => (
                <Flex key={idx} justify={msg.role === "user" ? "flex-end" : "flex-start"}>
                  <Box
                    bg={msg.role === "user" ? "blue.100" : "green.100"}
                    p={2}
                    borderRadius="md"
                    maxW="80%"
                  >
                    <Text whiteSpace="pre-wrap">{msg.content}</Text>
                  </Box>
                </Flex>
              ))}

              {isLoading && (
                <Flex justify="flex-start">
                  <Box
                    bg="green.50"
                    p={2}
                    borderRadius="md"
                    maxW="80%"
                    display="flex"
                    alignItems="center"
                    gap={2}
                  >
                    <Spinner size="sm" color="green.500" />
                    <Text fontSize="sm" color="gray.500">
                      El bot está escribiendo...
                    </Text>
                  </Box>
                </Flex>
              )}

              <div ref={messagesEndRef} />
            </VStack>

            {/* Input */}
            <Box position="relative" bg="white" px={4} py={3} borderTop="1px solid" borderColor="gray.200">
              <Textarea
                placeholder="Escribe un mensaje..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                resize="none"
                maxLength={MAX_CHARS}
                height="60px"
                borderRadius="full"
                px={4}
                pr={16}
                border="2px solid"
                borderColor="green"
                _focus={{
                  borderColor: "green.400",
                  boxShadow: "0 0 0 1px #074d0cff",
                }}
                disabled={isSending}
              />
              <Box position="absolute" right={5} top="50%" transform="translateY(-50%)">
                <Button
                  colorScheme="blue"
                  onClick={handleSend}
                  isDisabled={isSending || !input.trim() || input.length > MAX_CHARS}
                  borderRadius="full"
                  size="sm"
                  bg="green"
                  color="white"
                  _hover={{ bg: "green.600" }}
                  _disabled={{ bg: "gray.300", cursor: "not-allowed" }}
                  minW="40px"
                  h="40px"
                  fontSize="20px"
                  fontWeight="bold"
                >
                  ⬆
                </Button>
              </Box>
              <Text fontSize="sm" color={input.length > MAX_CHARS ? "red.500" : "gray.500"} mt={1}>
                {input.length} / {MAX_CHARS}
              </Text>
            </Box>
          </Box>
        </Box>
      </Flex>
    </Flex>
  );
};

export default Chat;