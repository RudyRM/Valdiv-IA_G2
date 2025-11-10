import { Box, Button, Text, Textarea, Flex,Spinner } from "@chakra-ui/react";
import { ArrowUp } from "lucide-react";
import { useCallback, useRef, useEffect } from "react";
import RecorderButton from "./recorder"; 

interface MessageInputProps {
  input: string;
  setInput: (val: string) => void;
  handleSend: (prompt?: string) => void;
  handleKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  isSending: boolean;
  maxChars: number;
  onVoiceResult?: (r: { text: string; audioUrl?: string; durationSec?: number }) => void;
  isAudioProcessing?: boolean;
  onMicProcessingChange?: (busy: boolean) => void;
}

const MessageInput: React.FC<MessageInputProps> = ({
  input,
  setInput,
  handleSend,
  handleKeyDown,
  isSending,
  maxChars,
  onVoiceResult,
  isAudioProcessing = false,
  onMicProcessingChange,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const stableVoiceResult = useCallback(
    (r: { text: string; audioUrl?: string; durationSec?: number }) => {
      if (onVoiceResult) {
        onVoiceResult(r);
      } else {
        // fallback: enviar texto al flujo normal
        setInput(r.text);
        handleSend(r.text);
      }
    },
    [onVoiceResult, setInput, handleSend]
  ); 
  useEffect(() => {
    if (input === '' && textareaRef.current) {
      textareaRef.current.style.height = '60px';
      textareaRef.current.style.borderRadius = '24px';
    }
  }, [input]);

  const disabled = isSending || isAudioProcessing;
  const rightPadding = isAudioProcessing ? "132px" : "108px"; // deja espacio extra si aparece el spinner

  return (
    <Box
      position="sticky"
      bottom="0"
      bg="white"
      px={4}
      py={3}
      borderTop="1px solid"
      borderColor="gray.200"
      boxShadow="0 -4px 20px rgba(0,0,0,0.04)"
      backdropFilter="blur(12px)"
      zIndex={10}
    >
      {/* Fila principal */}
      <Flex align="flex-end" gap={2}>
        {/* Wrapper relativo para incrustar botones dentro del textarea */}
        <Box position="relative" flex="1">
          <Textarea
            ref={textareaRef}
            placeholder={isAudioProcessing ? "Transcribiendo audio…" : "Escribe tu mensaje..."}
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              const target = e.target as HTMLTextAreaElement;

              if (target.value.length < input.length) target.style.height = "60px";

              const newHeight =
                target.value === ""
                  ? 60
                  : Math.min(Math.max(target.scrollHeight, 60), 200);
              target.style.height = newHeight + "px";

              const heightRatio = (newHeight - 60) / (200 - 60);
              const currentRadius = 24 - heightRatio * 10;
              target.style.borderRadius = currentRadius + "px";
            }}
            onKeyDown={handleKeyDown}
            resize="none"
            maxLength={maxChars}
            height="60px"
            borderRadius="24px"
            px={4}
            py={4}
            /* deja espacio para spinner (24px aprox) + 2 botones (44px c/u) + gap */
            pr={rightPadding}
            border="1px solid"
            borderColor="gray.300"
            _focus={{
              borderColor: "#4CE07E",
              boxShadow: "0 0 0 2px rgba(76,224,126,0.25)",
            }}
            _hover={{ borderColor: "gray.400" }}
            disabled={disabled}          // 👈 bloquea al enviar o procesar audio
            aria-busy={disabled}
            fontSize="sm"
            transition="height 0.2s ease, border-radius 0.2s ease, box-shadow 0.2s ease"
            overflowY={input.split("\n").length * 24 > 140 ? "auto" : "hidden"}
            style={{ minHeight: "60px", maxHeight: "200px" }}
            bg="gray.50"
          />

          {/* Botonera incrustada a la derecha, dentro del textarea */}
          <Flex
            position="absolute"
            right="8px"
            bottom="14px"         // 👈 un poco más arriba para alinear con el padding vertical
            align="center"
            gap={2}
            zIndex={1}
          >
            {isAudioProcessing && <Spinner size="sm" />}
            {/* 🎙️ Micrófono */}
            <RecorderButton
              uploadUrl="http://localhost:4005/api/audio" // link del backend
              onResult={stableVoiceResult}
              onProcessingChange={onMicProcessingChange}
              disabled={isAudioProcessing || isSending}
            />
            {/* ➤ Enviar */}
            <Button
              onClick={() => handleSend()}
              disabled={disabled || !input.trim() || input.length > maxChars}  // 👈 bloquea al procesar audio
              borderRadius="full"
              size="md"
              bg="#4CE07E"
              color="white"
              minW="44px"
              h="44px"
              boxShadow="0 3px 8px rgba(72,187,120,0.25)"
              _hover={{ bg: "#3dd472", transform: "scale(1.05)" }}
              _active={{ bg: "#35c46a", transform: "scale(0.97)" }}
              _disabled={{
                bg: "gray.100",
                color: "gray.400",
                cursor: "not-allowed",
                transform: "none",
              }}
            >
              <ArrowUp size={18} strokeWidth={2.5} />
            </Button>
          </Flex>
        </Box>
      </Flex>

      {/* Contador de caracteres */}
      <Flex justify="flex-end" mt={1}>
        <Text
          fontSize="xs"
          color={input.length > maxChars ? "red.500" : "gray.500"}
          fontWeight="medium"
        >
          {input.length} / {maxChars}
        </Text>
      </Flex>
    </Box>
  );

};

export default MessageInput;
