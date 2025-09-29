import {
  Box,
  VStack,
  Button,
  IconButton,
  Text,
} from "@chakra-ui/react";
import { Link, useLocation } from "react-router-dom";
import { FiMenu, FiX, FiMessageSquare, FiSearch } from "react-icons/fi";

interface SidebarProps {
  isOpen: boolean;
  toggleSidebar: () => void;
  newChat: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  toggleSidebar,
  newChat,
}) => {
  const location = useLocation();

  const bg = "white";
  const textColor = "gray.800";
  const hoverBg = "green.50";
  const selectedBg = "green.100";
  const borderColor = "gray.200";

  const isActive = (path: string) => location.pathname === path;

  return (
    <Box
      as="nav"
      w={isOpen ? "285px" : "72px"}
      bg={bg}
      color={textColor}
      h="100vh"
      transition="width 0.3s ease"
      overflow="hidden"
      p={3}
      borderRight="1px solid"
      borderColor={borderColor}
    >
      <VStack align="stretch" spacing={3} h="100%">
        <Box
          display="flex"
          justifyContent={isOpen ? "space-between" : "center"}
          alignItems="center"
        >
          {/* Logo */}
          {isOpen && <Button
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
          </Button>}

          {/* Toggle Sidebar */}
          <Button
            onClick={toggleSidebar}
            variant="ghost"
            p={1}
            display="flex"
            alignItems="center"
            justifyContent="center"
            _hover={{ bg: hoverBg }}
          >
            <Box as={isOpen ? FiX : FiMenu} w={6} h={6} color={textColor} />
          </Button>
        </Box>


        {/* Botón Nuevo Chat */}
        <Button
          as={Link}
          to="/chat"
          onClick={newChat}
          size="sm"
          variant="ghost"
          bg={isActive("/") ? selectedBg : "transparent"}
          _hover={{ bg: hoverBg }}
          display="flex"
          alignItems="center"
          justifyContent={isOpen ? "flex-start" : "center"}
        >
          <Box as={FiMessageSquare} w={4} h={4} mr={isOpen ? 2 : 0} /> {/* Icono */}
          {isOpen && "Nueva conversación"}
        </Button>

        {/* Botón Buscar Chat */}
        <Button
          size="sm"
          variant="ghost"
          _hover={{ bg: hoverBg }}
          display="flex"
          alignItems="center"
          justifyContent={isOpen ? "flex-start" : "center"}
        >
          <Box as={FiSearch} w={4} h={4} mr={isOpen ? 2 : 0} /> {/* Icono */}
          {isOpen ? "Buscar conversación" : null}
        </Button>

        {/* Más opciones */}
        {isOpen && (
          <Button
            variant="ghost"
            _hover={{ bg: hoverBg }}
            display="flex"
            alignItems="center"
            justifyContent="flex-start"
            size="sm"
          >
            Opción 3
          </Button>
        )}

        {/* Footer */}
        <Box mt="auto" pt={3} borderTop="1px solid" borderColor={borderColor}>
          <Text
            fontSize="xs"
            color="gray.500"
            textAlign={isOpen ? "left" : "center"}
          >
            {isOpen ? "© 2025 Valdiv_IA" : "©"}
          </Text>
        </Box>
      </VStack>
    </Box>
  );
};

export default Sidebar;
