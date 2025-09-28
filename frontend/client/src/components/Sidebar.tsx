import { VStack, Button } from "@chakra-ui/react";
import { Link } from "react-router-dom";

interface SidebarProps {
  isOpen: boolean;
  toggleSidebar: () => void;
  newChat: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, toggleSidebar, newChat }) => {
  return (
    <VStack
      w={isOpen ? "250px" : "80px"}
      transition="width 0.3s"
      overflow="hidden"
      bg="gray.100"
      p={isOpen ? 4 : 2}
      spacing={3}
      align="center"
    >
      <Button
        as={Link}
        to="/"
        colorScheme="purple"
        bg="green"
        size={isOpen ? "md" : "sm"}
        w={isOpen ? "100%" : "60px"}
      >
        ⬅
      </Button>

      <Button
        size="sm"
        bg="green"
        w={isOpen ? "100%" : "60px"}
        onClick={toggleSidebar}
      >
        {isOpen ? "Cerrar" : "Abrir"}
      </Button>

      <Button
        colorScheme="blue"
        bg="green"
        size={isOpen ? "md" : "sm"}
        w={isOpen ? "100%" : "60px"}
        onClick={newChat}
      >
        Nuevo Chat
      </Button>

      <Button
        bg="green"
        colorScheme="green"
        size={isOpen ? "md" : "sm"}
        w={isOpen ? "100%" : "60px"}
      >
        Opción 3
      </Button>
    </VStack>
  );
};

export default Sidebar;
