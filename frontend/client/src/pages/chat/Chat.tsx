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
import { Link } from 'react-router-dom';

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

const Chat: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const handleSend = async () => {
    if (input.trim() === "") return;
    const userMessage: ChatMessage = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");

    // --- Enviar prompt a Ollama ---
    const res = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "llama3:8b",
        prompt: input,
        stream: true,
      }),
    });

    const reader = res.body!.getReader();
    const decoder = new TextDecoder();
    let text = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const chunk = decoder.decode(value, { stream: true });

      for (const line of chunk.split("\n")) {
        if (!line.trim()) continue;
        try {
          const obj = JSON.parse(line);
          if (obj.response) text += obj.response;
        } catch (e) {
          console.error("Error parsing:", e);
        }
      }
    }

    const assistantMessage: ChatMessage = { role: "assistant", content: text };
    setMessages((prev) => [...prev, assistantMessage]);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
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

        <Button as={Link} to="/"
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
  
  {/* HEADER */}
  <Box
    
    h="50px"
    borderBottom="1px solid"
    borderColor="gray.200"
    px={6}
    display="flex"
    alignItems="center"
    justifyContent="space-between"
    bg="gray.50"
  >
    <Text fontSize="2xl" fontWeight="bold" color="green">
      ValdivIA
    </Text>
  </Box>

  {/* CONTENEDOR CENTRAL DEL CHAT */}
  <Box flex="1" overflowY="auto" display="flex" justifyContent="center">
    <Box
      w="100%"
      maxW="1500px"   // ancho máximo como container
      flex="1"
      display="flex"
      flexDirection="column"
      p={4}
    >
      {/* Mensajes */}
      <VStack align="stretch" spacing={3} flex="1">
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
      <Box mt={4} position="relative">
        <Textarea
          placeholder="Escribe un mensaje..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          resize="none"
          maxLength={500}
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
        />
        <Box
          position="absolute"
          right={2}
          top="50%"
          transform="translateY(-50%)"
        >
          <Button
            colorScheme="blue"
            onClick={handleSend}
            isDisabled={input.trim() === ""}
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
            fontSize="18px"
            fontWeight="bold"
          >
            ⬆
          </Button>
        </Box>
      </Box>
    </Box>
  </Box>
</Flex>
</Flex>
  );
};

export default Chat;
