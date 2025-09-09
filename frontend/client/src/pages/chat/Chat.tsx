import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Button,
  Input,
  VStack,
  HStack,
  Text,
  Flex,
} from '@chakra-ui/react';

const Chat: React.FC = () => {
  const [messages, setMessages] = useState<string[]>([]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const handleSend = () => {
    if (input.trim() === '') return;
    setMessages([...messages, input]);
    setInput('');
    fetch("http://localhost:3000/api/message", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message: input }),
    })
      .then((res) => res.json())
      .then((data) => console.log(data));

  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleSend();
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <Flex direction="column" h="100vh" p={4} bg="gray.50">
      <Box
        flex="1"
        overflowY="auto"
        mb={4}
        p={4}
        borderWidth="1px"
        borderRadius="md"
        bg="white"
      >
        <VStack align="start" gap={3}>
          {messages.map((msg, idx) => (
            <Box key={idx} bg="blue.100" p={2} borderRadius="md" maxW="80%">
              <Text>{msg}</Text>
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
        />
        <Button colorScheme="blue" onClick={handleSend}>
          Enviar
        </Button>
      </HStack>
    </Flex>
  );
};

export default Chat;
