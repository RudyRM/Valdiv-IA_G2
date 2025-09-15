import React, { useState, useRef, useEffect } from 'react';
import { Box, Button, Input, VStack, HStack, Text, Flex } from '@chakra-ui/react';
import { Toaster, toaster } from "../../components/ui/toaster";

type ChatMsg = { role: 'user' | 'assistant'; content: string };

const API_URL = 'http://localhost:3000'; // opcional .env

const Chat: React.FC = () => {
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const handleSend = async () => {
    const text = input.trim();
    if (!text) return;

    // Pinta de inmediato el mensaje del usuario
    setMessages((prev) => [...prev, { role: 'user', content: text }]);
    setInput('');

    try {
      const res = await fetch(`${API_URL}/chat`, {  // <-- sin /api/message
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
      });
      const data = await res.json();

      // Opción A (devuelve {status, reply})
      if (data.status === 'ok') {
        setMessages((prev) => [...prev, { role: 'assistant', content: data.reply || '(sin respuesta)' }]);
      } else if (data.reply) {
        // Opción B (devuelve {reply})
        setMessages((prev) => [...prev, { role: 'assistant', content: data.reply }]);
      } else {
        throw new Error(data.error || 'Respuesta inválida del servidor');
      }
    } catch (err: any) {
      toaster.create({
        title: 'Error',
        description: err.message || 'No se pudo conectar con el servidor.',
        status: 'error',
        duration: 3000,
        isClosable: true,
        position: 'top',
        colorScheme: 'red',
      });
      // Reversa si quieres eliminar el último "user" cuando hay error:
      // setMessages((prev) => prev.slice(0, -1));
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleSend();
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
        <Input
          placeholder="Escribe un mensaje..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          bg="white"
          maxLength={500}
        />
        <Button colorScheme="blue" onClick={handleSend}>Enviar</Button>
      </HStack>
    </Flex>
  );
};

export default Chat;
