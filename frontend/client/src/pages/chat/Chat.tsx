import React, { useState, useRef, useEffect } from 'react';
import { Box, Button, Input, VStack, HStack, Text, Flex } from '@chakra-ui/react';
import { Toaster, toaster } from "../../components/ui/toaster";
import { ErrorCode, ErrorMessages } from "../../../../../shared/errors";

type ChatMsg = { role: 'user' | 'assistant'; content: string };

const API_URL =  import.meta.env.VITE_API_URL;
const MAX_CHARS = parseInt(import.meta.env.VITE_MAX_CHARS);

const Chat: React.FC = () => {
  const [messages, setMessages] = useState<ChatMsg[]>([
    { role: "assistant", content: "¡Hola! 👋 Soy tu asistente, ¿en qué puedo ayudarte hoy?" }
  ]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const [isSending, setIsSending] = useState(false);
const handleSend = async () => {
  const text = input.trim();
  if (!text || isSending) return;

  // agrega el mensaje del usuario
  setMessages((prev) => [...prev, { role: 'user', content: text }]);
  setInput('');
  setIsSending(true);

  try {
    const res = await fetch(`${API_URL}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text }),
    });

    const payloadText = await res.text();
    let data: any = null;
    try {
      data = payloadText ? JSON.parse(payloadText) : null;
    } catch {
      // si el servidor devolvió basura, lo tratamos como error
      data = null;
    }

    // Caso 1: error HTTP (400, 500, etc.)
    if (!res.ok) {
      const msg = data?.error || `Error HTTP ${res.status}`;
      setMessages((prev) => [...prev, { role: 'assistant', content: `⚠️ ${msg}` }]);
      return;
    }

    // Caso 2: backend respondió con { status:"error" }
    if (data?.status === 'error') {
      const code = data?.code ? ` (${data.code})` : '';
      const msg = data?.error || 'Error desconocido';
      setMessages((prev) => [...prev, { role: 'assistant', content: `⚠️ ${msg}${code}` }]);
      return;
    }

    // Caso 3: respuesta normal
    setMessages((prev) => [
      ...prev,
      { role: 'assistant', content: data?.reply || '(sin respuesta)' },
    ]);
  } catch (e: any) {
    // Errores de red o de conexión
    setMessages((prev) => [
      ...prev,
      { role: 'assistant', content: '⚠️ No se pudo conectar con el servidor.' },
    ]);
  } finally {
    setIsSending(false);
  }
};

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (!isSending) handleSend();
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <Flex direction="column" h="100vh" p={4} bg="gray.50">
      <Toaster />
      <Box flex="1" overflowY="auto" mb={4} p={4} borderWidth="1px" borderRadius="md" bg="white">
        <VStack align="start" gap={3}>
          {messages.map((msg, idx) => (
            <Box
              key={idx}
              bg={msg.role === 'user' ? 'blue.100' : 'gray.100'}
              alignSelf={msg.role === 'user' ? 'flex-end' : 'flex-start'}
              p={2}
              borderRadius="md"
              maxW="80%"
            >
              <Text fontWeight="bold">{msg.role === 'user' ? 'Tú' : 'Bot'}</Text>
              <Text whiteSpace="pre-wrap">{msg.content}</Text>
            </Box>
          ))}
          <div ref={messagesEndRef} />
        </VStack>
      </Box>

      <HStack gap={2}>
        <VStack align="start" flex="1">
          <Input
            placeholder="Escribe un mensaje..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            bg="white"
            maxLength={MAX_CHARS}                 // límite duro en el input
            disabled={isSending}
            aria-busy={isSending}
          />
          <Text fontSize="sm" color={input.length > MAX_CHARS ? "red.500" : "gray.500"}>
            {input.length} / {MAX_CHARS}
          </Text>
        </VStack>

        <Button
          colorScheme="blue"
          onClick={handleSend}
          disabled={isSending || !input.trim() || input.length > MAX_CHARS}
          loading={isSending}
          loadingText="Enviando…"
        >
          Enviar
        </Button>
      </HStack>
    </Flex>
  );
};
export default Chat;
