import {
  Box,
  VStack,
  Button,
  Text,
  HStack,
} from "@chakra-ui/react";

import { Link, useLocation, useNavigate } from "react-router-dom";
import { FiMenu, FiX, FiMessageSquare, FiSearch, FiSettings, FiLogOut } from "react-icons/fi";
import { useState } from "react";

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
  const navigate = useNavigate();
  const [showUserMenu, setShowUserMenu] = useState(false);

  const bg = "white";
  const textColor = "gray.800";
  const hoverBg = "green.50";
  const selectedBg = "green.100";
  const borderColor = "gray.200";

  const isActive = (path: string) => location.pathname === path;

  // Obtener email del localStorage
  const userData = localStorage.getItem("user");
  const user = userData ? JSON.parse(userData) : null;
  const userEmail = user?.email || "user@example.com";
  const userInitial = userEmail.charAt(0).toUpperCase();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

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
            <Box as={isOpen ? FiX : FiMenu} w={6} h={6} color={textColor} />
          </Button>
        </Box>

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
          <Box as={FiMessageSquare} w={4} h={4} mr={isOpen ? 2 : 0} />
          {isOpen && "Nueva conversación"}
        </Button>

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
                {isOpen && <Text fontSize="sm" noOfLines={1}>{userEmail}</Text>}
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
      </VStack>
    </Box>
  );
};

export default Sidebar;
