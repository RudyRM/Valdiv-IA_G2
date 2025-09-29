import { Box, Button, Text, Textarea } from "@chakra-ui/react";
import { ArrowUp } from "lucide-react";
import { useRef, useEffect } from "react";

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
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Reset textarea size when input is cleared
  useEffect(() => {
    if (input === '' && textareaRef.current) {
      textareaRef.current.style.height = '60px';
      textareaRef.current.style.borderRadius = '30px';
    }
  }, [input]);

  return (
    <Box
      position="sticky"
      bottom="0"
      bg="white"
      px={4}
      py={3}
      borderColor="gray.200"
    >
      <Textarea
        ref={textareaRef}
        placeholder="Escribe un mensaje..."
        value={input}
        onChange={(e) => {
          setInput(e.target.value);
          // Auto-resize functionality - smoother approach
          const target = e.target;
          
          // Only reset if we're shrinking content
          if (target.value.length < input.length) {
            target.style.height = '60px';
          }
          
          // Calculate new height
          const newHeight = target.value === '' ? 60 : Math.min(Math.max(target.scrollHeight, 60), 200);
          target.style.height = newHeight + 'px';
          
          // Dynamic border radius based on height
          let currentRadius;
          if (newHeight <= 60 || target.value === '') {
            currentRadius = 30; // Very round when single line or empty
          } else {
            // Quickly transition to more square when multiline
            const heightRatio = (newHeight - 60) / (200 - 60);
            currentRadius = 30 - (heightRatio * 18); // Goes from 30px to 12px
          }
          target.style.borderRadius = currentRadius + 'px';
        }}
        onKeyDown={handleKeyDown}
        resize="none"
        maxLength={maxChars}
        height="60px"
        borderRadius="30px"
        px={4}
        py={4}
        border="1px solid"
        borderColor="gray.300"
        _focus={{
          borderColor: "gray.400",
          boxShadow: "0 0 0 1px rgba(0,0,0,0.1)",
        }}
        _hover={{
          borderColor: "gray.400"
        }}
        disabled={isSending}
        aria-busy={isSending}
        transition="height 0.15s ease, border-radius 0.15s ease"
        overflowY={input.split('\n').length * 24 > 140 ? "auto" : "hidden"}
        style={{
          minHeight: "60px",
          maxHeight: "200px"
        }}
      />
      <Box
        position="absolute"
        right={5}
        bottom={12}
      >
        <Button
          onClick={handleSend}
          isDisabled={isSending || !input.trim() || input.length > maxChars}
          borderRadius="full"
          size="sm"
          bg="rgba(34, 197, 94, 0.15)"
          color="green.600"
          right={2}
          bottom={1}
          _hover={{ 
            bg: "rgba(34, 197, 94, 0.25)",
            transform: "scale(1.05)",
            transition: "all 0.2s ease"
          }}
          _active={{
            bg: "rgba(34, 197, 94, 0.35)",
            transform: "scale(0.98)"
          }}
          _disabled={{
            bg: "gray.100",
            color: "gray.400",
            cursor: "not-allowed",
            _hover: {
              bg: "gray.100",
              transform: "none"
            }
          }}
          minW="40px"
          h="40px"
          display="flex"
          alignItems="center"
          justifyContent="center"
          boxShadow="0 1px 4px rgba(0, 0, 0, 0.05)"
          transition="all 0.2s ease"
          border="1px solid"
          borderColor="rgba(34, 197, 94, 0.2)"
        >
          <ArrowUp size={18} />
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