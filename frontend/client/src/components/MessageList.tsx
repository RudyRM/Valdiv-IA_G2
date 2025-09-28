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
  );
};

export default MessageList;
