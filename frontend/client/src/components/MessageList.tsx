import { VStack, Flex, Box, Text, Spinner, Image } from "@chakra-ui/react";
import { motion } from "framer-motion";
import { MutableRefObject } from "react";
import loboMarino from "../assets/lobo-marino-cara.png";
import sealSound from "../assets/seal-sound.mp3";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Link } from "@chakra-ui/react";


type ChatMsg = {
  role: "user" | "assistant";
  content: string;
  audioUrl?: string;
  durationSec?: number; 
};

interface MessageListProps {
  messages: ChatMsg[];
  isLoading: boolean;
  messagesEndRef: MutableRefObject<HTMLDivElement | null>;
}

const MotionBox = motion.create(Box);
const MotionImage = motion.create(Image);

const audio = new Audio(sealSound);

const playSound = () => {
  audio.currentTime = 0; // Reinicia el sonido si se hace click varias veces
  audio.play().catch(() => {
    console.warn(
      "No se pudo reproducir el sonido (interacción bloqueada por el navegador)"
    );
  });
};

const MessageList: React.FC<MessageListProps> = ({
  messages,
  isLoading,
  messagesEndRef,
}) => {
  return (
    <VStack
      align="stretch"
      spacing={6}
      flex="1" // <-- Ocupa el espacio flexible restante
      px={{ base: 4, md: 6 }}
      py={{ base: 4, md: 8 }}
      overflowY="auto" // <-- Este componente maneja su propio scroll
      pb="100px" // <-- Padding inferior para el MessageInput (que es sticky)
      sx={{
        scrollbarWidth: "thin",
        scrollbarColor: "rgba(0,0,0,0.15) transparent",
      }}
    >
      {messages.map((msg, idx) => (
        <Flex
          key={idx}
          justify={msg.role === "user" ? "flex-end" : "flex-start"}
          align="flex-end"
          gap={3}
        >
          {/* Assistant avatar con zoom */}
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
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              cursor="pointer"
              onClick={playSound} // 🔊 Aquí se ejecuta el sonido
            >
              <MotionImage
                src={loboMarino}
                alt="Asistente lobo marino"
                w="100%"
                h="100%"
                objectFit="contain"
                whileHover={{ scale: 1.1 }}
                transition={{ type: "spring", stiffness: 250, damping: 18 }}
              />
            </MotionBox>
          )}

          {/* Message bubble */}
          <MotionBox
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            bg={msg.role === "user" ? "green.400" : "gray.50"}
            color={msg.role === "user" ? "white" : "gray.800"}
            borderRadius={
              msg.role === "user"
                ? "18px 18px 4px 18px"
                : "18px 18px 18px 4px"
            }
            px={4}
            py={3}
            maxW={{ base: "85%", md: "70%" }}
            boxShadow={
              msg.role === "user"
                ? "0 3px 8px rgba(72,187,120,0.25)"
                : "0 1px 3px rgba(0,0,0,0.08)"
            }
            border={
              msg.role === "assistant" ? "1px solid rgba(0,0,0,0.05)" : "none"
            }
            _hover={{
              transform: "translateY(-2px)",
              transition: "all 0.15s ease",
            }}
          >
          {msg.audioUrl && (
            <Box mb={2}>
              <audio
                controls
                src={msg.audioUrl}
                preload="metadata"
                style={{ width: "100%" }}
              />
              {typeof msg.durationSec === "number" && msg.durationSec > 0 && (
                <Text fontSize="xs" color="gray.500" mt={1}>
                  {Math.round(msg.durationSec)} s
                </Text>
              )}
            </Box>
          )}

          {/* 👇 Aquí va el contenido Markdown o texto del usuario */}
          <Box
            fontSize="15px"
            lineHeight="1.6"
            wordBreak="break-word"
            color={msg.role === "user" ? "white" : "gray.800"}
            sx={{
              "& h1, & h2, & h3": {
                fontWeight: "bold",
                mt: 2,
                mb: 1,
              },
              "& h1": { fontSize: "lg" },
              "& h2": { fontSize: "md" },
              "& h3": { fontSize: "sm" },
              "& p": { mb: 2 },
              "& ul, & ol": { pl: 5, mb: 2 },
              "& li": { mb: 1 },
              "& blockquote": {
                borderLeft: "3px solid #38A169",
                pl: 3,
                color: "gray.600",
                fontStyle: "italic",
                mb: 2,
              },
              "& code": {
                background: "rgba(0,0,0,0.05)",
                px: 1,
                borderRadius: "md",
                fontFamily: "monospace",
                fontSize: "0.9em",
              },
              "& pre": {
                background: "rgba(0,0,0,0.07)",
                p: 3,
                borderRadius: "md",
                overflowX: "auto",
                mb: 2,
              },
              "& a": {
                color: "green.500",
                textDecoration: "underline",
              },
            }}
          >
          {msg.role === "assistant" ? (
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                a: ({ href, children }) => (
                  <Link
                    href={href}
                    color="green.600"
                    textDecoration="underline"
                    fontWeight="medium"
                    _hover={{
                      color: "green.700",
                      textDecoration: "underline",
                      textDecorationThickness: "2px",
                    }}
                    isExternal
                  >
                    {children}
                  </Link>
                ),
              }}
            >
              {msg.content.replace(/\\n/g, "\n")}
            </ReactMarkdown>
          ) : (
            <Text whiteSpace="pre-wrap">{msg.content}</Text>
          )}
          </Box>

          </MotionBox>
        </Flex>
      ))}

      {/* Loader “Pensando…” */}
      {isLoading && (
        <Flex justify="flex-start" align="center" gap={2} ml={1}>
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
            animate={{ scale: [1, 1.1, 1] }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <Image
              src={loboMarino}
              alt="Asistente lobo marino"
              w="110%" // Ligero zoom para que no se vean bordes
              h="110%"
              objectFit="contain"
            />
          </MotionBox>
          <Box display="flex" alignItems="center" gap={2} py={2}>
            <Spinner size="sm" color="green.400" thickness="2px" />
            <Text fontSize="14px" color="gray.500" fontStyle="italic">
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
