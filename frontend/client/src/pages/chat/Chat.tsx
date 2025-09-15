import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Input,
  VStack,
  HStack,
  Text,
  Flex,
} from '@chakra-ui/react';
import { Toaster, toaster } from "../../components/ui/toaster"
import { useNavigate } from "react-router-dom";

type ChatMessage = {
  role: 'user' | 'assistant';
  content: string;
};

const Chat: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const handleSend = async () => {
    if (input.trim() === "") return;
    setInput("");

    const userMessage: ChatMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);

    // --- Enviar prompt a Ollama ---
    const res = await fetch('http://localhost:11434/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'llama3:8b',
        prompt: input,
        stream: true
      })
    });

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let text = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const chunk = decoder.decode(value, { stream: true });

      for (const line of chunk.split('\n')) {
        if (!line.trim()) continue;
        try {
          const obj = JSON.parse(line);
          if (obj.response) text += obj.response;
        } catch (e) {
          console.error("Error parsing:", e);
        }
      }
    }

    // Agregar respuesta del LLM al chat
    const assistantMessage: ChatMessage = { role: 'assistant', content: text };
    setMessages(prev => [...prev, assistantMessage]);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleSend();
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <Flex direction="column" h="100vh" p={4} bg="gray.50">
        <Button  
        colorScheme={"blue"} 
        alignSelf={"flex-end"}
        onClick={() => setMessages([])}
        >
          Iniciar Nuevo Chat
        </Button>
      <Toaster />
      <Box
        flex="1"
        overflowY="auto"
        mb={4}
        p={4}
        borderWidth="1px"
        borderRadius="md"
        bg="white"
      >
        <VStack align="stretch" gap={3}>
          {messages.map((msg, idx) => (
            <Flex
              key={idx}
              justify={msg.role === 'user' ? 'flex-start' : 'flex-end'}
            >
              <Box
                bg={msg.role === 'user' ? 'blue.100' : 'green.100'}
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
        <Button colorScheme="blue" onClick={handleSend}>
          Enviar
        </Button>
      </HStack>
    </Flex>
  );
};

export default Chat;
