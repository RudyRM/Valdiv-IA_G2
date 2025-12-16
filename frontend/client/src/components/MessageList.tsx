// components/MessageList.tsx
import { VStack, Flex, Box, Text, Spinner, Image } from "@chakra-ui/react";
import { motion } from "framer-motion";
import { MutableRefObject } from "react";
import loboMarino from "../assets/lobo-marino-cara.png";
import sealSound from "../assets/seal-sound.mp3";
import { FiRefreshCw, FiThumbsUp, FiThumbsDown } from "react-icons/fi";

// Tipo de mensaje (ahora soporta fuentes)
export type ChatMsg = { 
  role: "user" | "assistant"; 
  content: string; 
  fuentes?: string[];
  _id?: string;
  feedback?: "like" | "dislike";
};

interface MessageListProps {
  messages: ChatMsg[];
  isLoading: boolean;
  messagesEndRef: MutableRefObject<HTMLDivElement | null>;
  onFeedback: (index: number, type: "like" | "dislike") => void;
  onRetry: (index: number) => void;
}

const MotionBox = motion.create(Box);
const MotionImage = motion.create(Image);

const audio = new Audio(sealSound);

const playSound = () => {
  audio.currentTime = 0;
  audio.play().catch(() => console.warn("Audio bloqueado"));
};

const MessageList: React.FC<MessageListProps> = ({
  messages,
  isLoading,
  messagesEndRef,
  onFeedback,
  onRetry,
}) => {
  return (
    <VStack
      align="stretch"
      spacing={6}
      flex="1"
      px={{ base: 4, md: 6 }}
      py={{ base: 4, md: 8 }}
      overflowY="auto"
      pb="100px"
      sx={{
        scrollbarWidth: "thin",
        scrollbarColor: "rgba(0,0,0,0.15) transparent",
      }}
    >
      {messages.map((msg, idx) => (
        <Flex
          key={msg._id ?? idx}
          justify={msg.role === "user" ? "flex-end" : "flex-start"}
          align="flex-end"
          gap={3}
        >
          {msg.role === "assistant" && (
            <MotionBox
              w="40px"
              h="40px"
              minW="40px"
              borderRadius="full"
              overflow="hidden"
              boxShadow="0 2px 6px rgba(0,0,0,0.15)"
              display="flex"
              alignItems="center"
              justifyContent="center"
              bgGradient="radial(circle at center, #38A169, #2F855A)"
              whileHover={{ scale: 1.15 }}
              cursor="pointer"
              onClick={playSound}
            >
              <MotionImage
                src={loboMarino}
                alt="Asistente"
                w="100%"
                h="100%"
                objectFit="contain"
              />
            </MotionBox>
          )}

          {msg.role === "assistant" ? (
            <Flex
              direction="column"
              align="flex-start"
              gap={1}
              maxW={{ base: "85%", md: "70%" }}
              w="100%"
            >
              <MotionBox
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                bg="gray.50"
                color="gray.800"
                borderRadius="18px 18px 18px 4px"
                px={4}
                py={3}
                w="100%"
                boxShadow="0 1px 3px rgba(0,0,0,0.08)"
                border="1px solid rgba(0,0,0,0.05)"
              >
                <Text whiteSpace="pre-wrap" fontSize="15px" lineHeight="1.6">
                  {msg.content}
                </Text>
              </MotionBox>

              {/* ✅ Fuentes (debajo del mensaje del asistente) */}
              {msg.fuentes?.length ? (
                <Flex pl={2} gap={2} wrap="wrap" align="center">
                  <Text fontSize="12px" color="gray.500">
                    Fuentes:
                  </Text>
                  {msg.fuentes.map((f, i) => (
                    <Box
                      key={`${f}-${i}`}
                      fontSize="12px"
                      px={2}
                      py={1}
                      bg="gray.100"
                      borderRadius="full"
                      color="gray.700"
                      border="1px solid rgba(0,0,0,0.06)"
                    >
                      {f}
                    </Box>
                  ))}
                </Flex>
              ) : null}

              {/* Botones de acción */}
              <Flex gap={2} pl={2}>
                <MotionBox
                  w="28px"
                  h="28px"
                  borderRadius="full"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  bg="gray.100"
                  cursor="pointer"
                  whileHover={{ scale: 1.15 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => onRetry(idx)}
                >
                  <FiRefreshCw size={14} color="#1A202C" />
                </MotionBox>

                <MotionBox
                  w="28px"
                  h="28px"
                  borderRadius="full"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  bg={msg.feedback === "like" ? "green.100" : "gray.100"}
                  cursor="pointer"
                  whileHover={{ scale: 1.15 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => onFeedback(idx, "like")}
                >
                  <FiThumbsUp
                    size={14}
                    color={msg.feedback === "like" ? "#38A169" : "#1A202C"}
                  />
                </MotionBox>

                <MotionBox
                  w="28px"
                  h="28px"
                  borderRadius="full"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  bg={msg.feedback === "dislike" ? "red.100" : "gray.100"}
                  cursor="pointer"
                  whileHover={{ scale: 1.15 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => onFeedback(idx, "dislike")}
                >
                  <FiThumbsDown
                    size={14}
                    color={msg.feedback === "dislike" ? "#E53E3E" : "#1A202C"}
                  />
                </MotionBox>
              </Flex>
            </Flex>
          ) : (
            <MotionBox
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              bg="green.400"
              color="white"
              borderRadius="18px 18px 4px 18px"
              px={4}
              py={3}
              maxW={{ base: "85%", md: "70%" }}
              boxShadow="0 3px 8px rgba(72,187,120,0.25)"
            >
              <Text whiteSpace="pre-wrap" fontSize="15px" lineHeight="1.6">
                {msg.content}
              </Text>
            </MotionBox>
          )}
        </Flex>
      ))}

      {isLoading && (
        <Flex justify="flex-start" align="center" gap={2} ml={1}>
          <Box display="flex" alignItems="center" gap={2} py={2}>
            <Spinner size="sm" color="green.400" />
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
