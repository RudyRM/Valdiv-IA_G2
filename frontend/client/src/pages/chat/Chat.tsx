import React, { useState, useRef, useEffect } from "react";
import {
  Box,
  Button,
  Input,
  VStack,
  Text,
  Flex,
  Textarea,
} from "@chakra-ui/react";
import { Toaster } from "../../components/ui/toaster";
import { Link } from "react-router-dom";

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
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || isSending) return;

    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setInput("");
    setIsSending(true);

    try {
      const res = await fetch(`${API_URL}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });

      const payloadText = await res.text();
      let data: any = null;
      try {
        data = payloadText ? JSON.parse(payloadText) : null;
      } catch {
        data = null;
      }

      if (!res.ok) {
        const msg = data?.error || `Error HTTP ${res.status}`;
        setMessages((prev) => [...prev, { role: "assistant", content: `⚠️ ${msg}` }]);
        return;
      }

      if (data?.status === "error") {
        const code = data?.code ? ` (${data.code})` : "";
        const msg = data?.error || "Error desconocido";
        setMessages((prev) => [...prev, { role: "assistant", content: `⚠️ ${msg}${code}` }]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data?.reply || "(sin respuesta)" },
      ]);
    } catch (e: any) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "⚠️ No se pudo conectar con el servidor." },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!isSending) handleSend();
    }
  };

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
        <Button
          as={Link}
          to="/"
          colorScheme="purple"
          bg="green"
          size={isSidebarOpen ? "md" : "sm"}
          w={isSidebarOpen ? "100%" : "60px"}
        >
          ⬅
        </Button>

        <Button
          size="sm"
          bg="green"
          w={isSidebarOpen ? "100%" : "60px"}
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        >
          {isSidebarOpen ? "Cerrar" : "Abrir"}
        </Button>

        <Button
          colorScheme="blue"
          bg="green"
          size={isSidebarOpen ? "md" : "sm"}
          w={isSidebarOpen ? "100%" : "60px"}
          onClick={() => setMessages([])}
        >
          Nuevo Chat
        </Button>

        <Button
          bg="green"
          colorScheme="green"
          size={isSidebarOpen ? "md" : "sm"}
          w={isSidebarOpen ? "100%" : "60px"}
        >
          Opción 3
        </Button>
      </VStack>

      {/* Área derecha */}
      <Flex direction="column" flex="1" bg="white">
        <Toaster />

        {/* HEADER */}
        <Box
          h="70px"
          borderBottom="1px solid"
          borderColor="gray.200"
          px={6}
          display="flex"
          alignItems="center"
          justifyContent="space-between"
          bg="gray.50"
        >
          <Text fontSize="4xl" fontWeight="bold" color="green">
            ValdivIA
          </Text>
        </Box>

        {/* CONTENEDOR CENTRAL DEL CHAT */}
        <Box flex="1" overflowY="auto" display="flex" justifyContent="center">
          <Box
            w="70%"
            display="flex"
            flexDirection="column"
            p={4}
          >
            {/* Mensajes */}
            <VStack align="stretch" spacing={20} flex="1">
              {messages.map((msg, idx) => (
                <Flex
                  key={idx}
                  justify={msg.role === "user" ? "flex-end" : "flex-start"}
                >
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
              <div ref={messagesEndRef} />
            </VStack>

            {/* Input */}
            <Box   position="sticky"
            bottom="0"
            bg="white"
            px={4}
            py={3}
            borderTop="1px solid"
            borderColor="gray.200"
          >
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
                py={4}
                pr={16}
                border="2px solid"
                borderColor="green"
                _focus={{
                  borderColor: "green.400",
                  boxShadow: "0 0 0 1px #074d0cff",
                }}
                disabled={isSending}
                aria-busy={isSending}
              />
              <Box
                position="absolute"
                right={5}
                top="50%"
                transform="translateY(-85%)"
              >
                <Button
                  colorScheme="blue"
                  onClick={handleSend}
                  isDisabled={
                    isSending || !input.trim() || input.length > MAX_CHARS
                  }
                  borderRadius="full"
                  size="sm"
                  bg="green"
                  color="white"
                  _hover={{ bg: "green.600" }}
                  _disabled={{
                    bg: "gray.300",
                    cursor: "not-allowed",
                  }}
                  minW="40px"
                  h="40px"
                  fontSize="20px"
                  fontWeight="bold"
                >
                  ⬆
                </Button>
              </Box>
              <Text
                fontSize="sm"
                color={input.length > MAX_CHARS ? "red.500" : "gray.500"}
                mt={1}
              >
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
