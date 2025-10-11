import {
  Box,
  Flex,
  HStack,
  Link,
  IconButton,
  Button,
  useDisclosure,
  Stack,
  Heading,
} from "@chakra-ui/react";
import { Link as RouterLink } from "react-router-dom";
import React from "react";

// Íconos SVG personalizados
const HamburgerIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    width="1.5em"
    height="1.5em"
    {...props}
  >
    <line x1="3" y1="12" x2="21" y2="12" />
    <line x1="3" y1="6" x2="21" y2="6" />
    <line x1="3" y1="18" x2="21" y2="18" />
  </svg>
);

const CloseIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    width="1.5em"
    height="1.5em"
    {...props}
  >
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

interface NavLinkProps {
  href: string;
  children: React.ReactNode;
}

const NavLink: React.FC<NavLinkProps> = ({ href, children }) => (
  <Link
    as={RouterLink}
    to={href}
    px={3}
    py={2}
    rounded="md"
    fontWeight="medium"
    _hover={{ textDecoration: "none", bg: "gray.100" }}
  >
    {children}
  </Link>
);

export default function Navbar() {
  const { isOpen, onOpen, onClose } = useDisclosure();

  return (
    <Box bg="white" px={4} shadow="md" position="sticky" top={0} zIndex={50}>
      <Flex
        h={16}
        alignItems="center"
        justifyContent="space-between"
        maxW="6xl"
        mx="auto"
      >
        {/* Logo */}
        <Heading size="md" color="green.400" fontWeight="bold">
          Valdiv_IA
        </Heading>

        {/* Menú centrado en desktop */}
        <HStack
          as="nav"
          spacing={8}
          display={{ base: "none", md: "flex" }}
          position="absolute"
          left="50%"
          transform="translateX(-50%)"
        >
          <NavLink href="/">Home</NavLink>
          <NavLink href="/nosotros">Nosotros</NavLink>
        </HStack>

        {/* Botones de acción y menú móvil */}
        <Flex alignItems="center" gap={3}>
          {/* Botones visibles en desktop */}
          <Button
            as={RouterLink}
            to="/login"
            variant="ghost"
            colorScheme="green"
            size="sm"
            fontWeight="medium"
            display={{ base: "none", md: "inline-flex" }}
          >
            Iniciar Sesión
          </Button>
          <Button
            as={RouterLink}
            to="/register"
            colorScheme="green"
            size="sm"
            fontWeight="medium"
            opacity={0.9}
            _hover={{ opacity: 1 }}
            display={{ base: "none", md: "inline-flex" }}
          >
            Registrarse
          </Button>

          {/* Botón menú móvil */}
          <IconButton
            size="md"
            icon={isOpen ? <CloseIcon /> : <HamburgerIcon />}
            aria-label="Abrir menú"
            display={{ md: "none" }}
            onClick={isOpen ? onClose : onOpen}
            position="absolute"
            top={4}
            right={4}
          />
        </Flex>
      </Flex>

      {/* Menú móvil */}
      {isOpen && (
        <Box
          pb={4}
          display={{ md: "none" }}
          position="absolute"
          top="64px" // altura del navbar
          right={0}
          left={0}
          bg="white"
          shadow="md"
          zIndex={40}
        >
          <Stack as="nav" spacing={4} px={4}>
            <NavLink href="/">Home</NavLink>
            <NavLink href="/nosotros">Nosotros</NavLink>
            <Button
              as={RouterLink}
              to="/login"
              variant="ghost"
              colorScheme="green"
              w="full"
            >
              Iniciar Sesión
            </Button>
            <Button
              as={RouterLink}
              to="/register"
              colorScheme="green"
              w="full"
              opacity={0.9}
              _hover={{ opacity: 1 }}
            >
              Registrarse
            </Button>
          </Stack>
        </Box>
      )}
    </Box>
  );
}
