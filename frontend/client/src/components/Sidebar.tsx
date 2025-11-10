import {
  Box,
  VStack,
  Button,
  Text,
  HStack,
  Flex,
} from "@chakra-ui/react";
import { Link, useNavigate } from "react-router-dom";
import {
  FiMenu,
  FiX,
  FiMessageSquare,
  FiSearch,
  FiSettings,
  FiLogOut,
  FiHash,
} from "react-icons/fi";
import { useState } from "react";
import { CategorySelector } from "./CategorySelector";

// Definimos los tipos de sesión aquí también para las props
type ChatMsg = { role: "user" | "assistant"; content: string };
type ChatSession = {
  session_id: string;
  updated_at: string;
  messages: ChatMsg[];
  [key: string]: any;
};

interface SidebarProps {
  isOpen: boolean;
  toggleSidebar: () => void;
  sessions: ChatSession[];
  currentSessionId: string | null;
  onNewChat: () => void;
  onSelectSession: (sessionId: string) => void;
  isMobile?: boolean; // <-- Prop para detectar móvil

  categories: string[];
  selectedCategories: string[];
  onChangeCategories: (values: string[]) => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  toggleSidebar,
  sessions,
  currentSessionId,
  onNewChat,
  onSelectSession,
  isMobile, // <-- Recibimos la prop
  categories,
  selectedCategories,
  onChangeCategories,
}) => {
  const navigate = useNavigate();
  const [showUserMenu, setShowUserMenu] = useState(false);

  const bg = "white";
  const textColor = "gray.800";
  const hoverBg = "green.50";
  const selectedBg = "green.100";
  const borderColor = "gray.200";

  // El "Nuevo Chat" está activo si currentSessionId es null
  const isNewChatActive = currentSessionId === null;

  // --- Información del usuario (sin cambios) ---
  const userData = localStorage.getItem("user");
  const user = userData ? JSON.parse(userData) : null;
  const userEmail = user?.email || "user@example.com";
  const userInitial = userEmail.charAt(0).toUpperCase();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };
  // ------------------------------------------

  return (
    <Box
      as="nav"
      // --- Lógica Responsiva ---
      position={isMobile ? "absolute" : "static"} // Posición absoluta en móvil
      // Ancho: 285px en móvil (si está abierto), responsivo en desktop
      w={isMobile ? "285px" : isOpen ? "285px" : "72px"}
      h="100vh"
      // Animación: Deslizamiento (transform) en móvil, cambio de ancho (width) en desktop
      transform={
        isMobile ? (isOpen ? "translateX(0)" : "translateX(-100%)") : "none"
      }
      transition={isMobile ? "transform 0.3s ease" : "width 0.3s ease"}
      zIndex={isMobile ? 1000 : 1} // z-index alto para estar sobre el overlay
      boxShadow={isMobile && isOpen ? "xl" : "none"} // Sombra en móvil
      // --- Fin Lógica Responsiva ---
      bg={bg}
      color={textColor}
      overflow="hidden"
      p={3}
      borderRight="1px solid"
      borderColor={borderColor}
    >
      {/* Usamos Flex con direction column para que el footer se pegue abajo */}
      <Flex direction="column" h="100%">
        {/* --- Header del Sidebar --- */}
        <Box
          display="flex"
          justifyContent={isOpen ? "space-between" : "center"}
          alignItems="center"
          mb={3}
        >
          {isOpen && (
            <Button
              as={Link}
              to="/"
              variant="ghost"
              p={1}
              display="flex"
              alignItems="center"
              justifyContent="center"
              _hover={{ bg: hoverBg }}
            >
              <Box as={FiMessageSquare} w={6} h={6} color="green" />
            </Button>
          )}

          <Button
            onClick={toggleSidebar}
            variant="ghost"
            p={1}
            display="flex"
            alignItems="center"
            justifyContent="center"
            _hover={{ bg: hoverBg }}
          >
            {/* Este botón ahora sirve para cerrar en móvil (FiX) 
                o abrir/cerrar en desktop (FiX / FiMenu) */}
            <Box as={isOpen ? FiX : FiMenu} w={6} h={6} color={textColor} />
          </Button>
        </Box>

        {/* --- Botón Nuevo Chat --- */}
        <Button
          size="sm"
          variant="ghost"
          bg={isNewChatActive ? selectedBg : "transparent"} // Resaltar si está activo
          _hover={{ bg: hoverBg }}
          display="flex"
          alignItems="center"
          justifyContent={isOpen ? "flex-start" : "center"}
          onClick={onNewChat} // Usa el handler del padre
        >
          <Box as={FiMessageSquare} w={4} h={4} mr={isOpen ? 2 : 0} />
          {isOpen && "Nueva conversación"}
        </Button>

        {/* --- Botón Buscar (funcionalidad no implementada) --- */}
        <Button
          size="sm"
          variant="ghost"
          _hover={{ bg: hoverBg }}
          display="flex"
          alignItems="center"
          justifyContent={isOpen ? "flex-start" : "center"}
        >
          <Box as={FiSearch} w={4} h={4} mr={isOpen ? 2 : 0} />
          {isOpen ? "Buscar conversación" : null}
        </Button>

        {/* --- Filtros/Categorías --- */}
        {isOpen ? (
          <Box mt={3} mb={2} p={2} border="1px solid" borderColor={borderColor} borderRadius="md">
            <HStack mb={2} color="gray.600">
              <Box as={FiHash} />
              <Text fontSize="sm" fontWeight="bold">Categorías</Text>
            </HStack>

            <CategorySelector
              categories={categories}
              selectedCategories={selectedCategories}
              onChangeCategories={onChangeCategories}
              isOpen={true}
            />
          </Box>
        ) : (
          <Button
            size="sm"
            variant="ghost"
            _hover={{ bg: hoverBg }}
            display="flex"
            alignItems="center"
            justifyContent="center"
            onClick={toggleSidebar}  // abre el sidebar
            mt={2}
          >
            <Box as={FiHash} w={4} h={4} />
          </Button>
        )}

        {/* --- Título de la Lista de Chats --- */}
        {isOpen && (
          <Text
            fontSize="xs"
            fontWeight="bold"
            color="gray.500"
            mt={4}
            mb={1}
            pl={2}
          >
            Historial
          </Text>
        )}

        {/* --- Lista de Sesiones (Contenedor con Scroll) --- */}
        <VStack
          flex="1" // Ocupa el espacio restante
          overflowY="auto" // Permite scroll
          align="stretch"
          spacing={1}
        >
          {sessions.map((session) => {
            // Usamos el primer mensaje como título, o el ID si no hay mensajes
            const title = session.messages[0]?.content || session.session_id;
            const isActive = session.session_id === currentSessionId;

            return (
              <Button
                key={session.session_id}
                size="sm"
                variant="ghost"
                bg={isActive ? selectedBg : "transparent"} // Resaltar si está activo
                _hover={{ bg: hoverBg }}
                display="flex"
                alignItems="center"
                justifyContent={isOpen ? "flex-start" : "center"}
                onClick={() => onSelectSession(session.session_id)} // Usa el handler del padre
                pl={isOpen ? 4 : 0} // Indentación
              >
                {/* Usamos un ícono diferente para distinguirlo del "nuevo chat" */}
                {isOpen && (
                  <Text
                    noOfLines={1}
                    title={title}
                    fontSize="sm"
                    fontWeight="normal"
                  >
                    {title.substring(0, 20) + (title.length > 20 ? "..." : "")}
                  </Text>
                )}
              </Button>
            );
          })}
        </VStack>

        {/* --- Footer (Menú de Usuario) --- */}
        <Box mt="auto" pt={3} borderTop="1px solid" borderColor={borderColor}>
          {/* ... (El código del footer con el menú de usuario no necesita cambios) ... */}
          <Box>
            <Button
              variant="ghost"
              w="100%"
              onClick={() => setShowUserMenu(!showUserMenu)}
              display="flex"
              alignItems="center"
              justifyContent={isOpen ? "flex-start" : "center"}
              _hover={{ bg: hoverBg }}
              px={2}
            >
              <HStack spacing={isOpen ? 3 : 0}>
                <Box
                  w="32px"
                  h="32px"
                  borderRadius="full"
                  bg="green.400"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  color="white"
                  fontWeight="bold"
                  fontSize="sm"
                >
                  {userInitial}
                </Box>
                {isOpen && (
                  <Text fontSize="sm" noOfLines={1}>
                    {userEmail}
                  </Text>
                )}
              </HStack>
            </Button>

            {showUserMenu && (
              <VStack
                align="stretch"
                bg="white"
                mt={1}
                border="1px solid"
                borderColor="gray.200"
                borderRadius="md"
                shadow="md"
                spacing={0}
                overflow="hidden"
              >
                <Button
                  variant="ghost"
                  justifyContent="flex-start"
                  size="sm"
                  leftIcon={<FiSettings />}
                  _hover={{ bg: hoverBg }}
                >
                  Configuración
                </Button>
                <Button
                  variant="ghost"
                  justifyContent="flex-start"
                  size="sm"
                  leftIcon={<FiLogOut />}
                  _hover={{ bg: hoverBg }}
                  onClick={handleLogout}
                >
                  Cerrar sesión
                </Button>
              </VStack>
            )}
          </Box>
        </Box>
      </Flex>
    </Box>
  );
};

export default Sidebar;
