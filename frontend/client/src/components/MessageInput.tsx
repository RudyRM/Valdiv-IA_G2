import { Box, Button, Text, Textarea } from "@chakra-ui/react";

interface MessageInputProps {
  input: string;
  setInput: (val: string) => void;
  handleSend: () => void;
  handleKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  isSending: boolean;
  maxChars: number;
}

const MessageInput: React.FC<MessageInputProps> = ({
  input,
  setInput,
  handleSend,
  handleKeyDown,
  isSending,
  maxChars,
}) => {
  return (
    <Box
      position="sticky"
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
        maxLength={maxChars}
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
          isDisabled={isSending || !input.trim() || input.length > maxChars}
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
        color={input.length > maxChars ? "red.500" : "gray.500"}
        mt={1}
      >
        {input.length} / {maxChars}
      </Text>
    </Box>
  );
};

export default MessageInput;
