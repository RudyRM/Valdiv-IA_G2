import { VStack, Flex, Box, Text, Spinner } from "@chakra-ui/react";
import { MutableRefObject } from "react";

type ChatMsg = { role: "user" | "assistant"; content: string };

interface MessageListProps {
  messages: ChatMsg[];
  isLoading: boolean;
  messagesEndRef: MutableRefObject<HTMLDivElement | null>;
}

const MessageList: React.FC<MessageListProps> = ({ messages, isLoading, messagesEndRef }) => {
  return (
    <VStack align="stretch" gap={10} flex="1" px={4} py={6}>
      {messages.map((msg, idx) => (
        <Flex
          key={idx}
          justify={msg.role === "user" ? "flex-end" : "flex-start"}
        >
          <Box
            bg={msg.role === "user" ? "rgba(34, 197, 94, 0.15)" : "transparent"}
            border={msg.role === "user" ? "1px solid" : "none"}
            borderColor="rgba(34, 197, 94, 0.2)"
            p={msg.role === "user" ? 4 : 0}
            borderRadius={msg.role === "user" ? "18px" : "0"}
            maxW="75%"
            boxShadow={msg.role === "user" ? "0 1px 4px rgba(0, 0, 0, 0.05)" : "none"}
            wordBreak="break-word"
            overflowWrap="break-word"

          >
            <Text 
              whiteSpace="pre-wrap" 
              color={msg.role === "user" ? "gray.800" : "gray.700"}
              fontSize="15px"
              lineHeight="1.5"
            >
              {msg.content}
            </Text>
          </Box>
        </Flex>
      ))}

      {isLoading && (
        <Flex justify="flex-start">
          <Box
            display="flex"
            alignItems="center"
            gap={2}
            py={2}
          >
            <Spinner size="sm" color="gray.400" thickness="2px" />
            <Text fontSize="14px" color="gray.500">
              Pensando...
            </Text>
          </Box>
        </Flex>
      )}

      <div ref={messagesEndRef} />
    </VStack>
  );
};

export default MessageList;