import React, { useState } from "react";
import {
  Box,
  Button,
  Input,
  Heading,
  VStack,
  Text,
} from "@chakra-ui/react";
import { Toaster, toaster } from "../../components/ui/toaster";
import { FormControl, FormLabel } from "@chakra-ui/form-control";

const Register: React.FC = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.email || !formData.password || !formData.confirmPassword) {
      toaster({
        title: "Campos incompletos",
        description: "Por favor complete todos los campos",
        variant: "destructive",
      });
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      toaster({
        title: "Contraseñas no coinciden",
        description: "Revisa tus contraseñas",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      // Aquí tu lógica para registrar al usuario
      toaster({
        title: "Registro exitoso",
        description: "Su cuenta ha sido creada",
      });
      setFormData({
        name: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
      });
    } catch (err) {
      toaster({
        title: "Error en registro",
        description: "Intente nuevamente",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Box
      minH="100vh"
      display="flex"
      alignItems="center"
      justifyContent="center"
      bg="gray.50"
      p={4}
    >
      <Box
        bg="white"
        p={8}
        borderRadius="lg"
        boxShadow="lg"
        maxW="md"
        w="100%"
      >
        <Heading as="h1" mb={6} size="lg" textAlign="center">
          Crear cuenta
        </Heading>
        <form onSubmit={handleSubmit}>
          <VStack spacing={4}>
            <FormControl id="name">
              <FormLabel>Nombre</FormLabel>
              <Input
                name="name"
                type="text"
                placeholder="Tu nombre"
                value={formData.name}
                onChange={handleChange}
              />
            </FormControl>
            <FormControl id="email">
              <FormLabel>Email</FormLabel>
              <Input
                name="email"
                type="email"
                placeholder="tu@email.com"
                value={formData.email}
                onChange={handleChange}
              />
            </FormControl>
            <FormControl id="phone">
              <FormLabel>Teléfono</FormLabel>
              <Input
                name="phone"
                type="phone"
                placeholder="+56 9 1234 5678"
                value={formData.phone}
                onChange={handleChange}
              />
            </FormControl>
            <FormControl id="password">
              <FormLabel>Contraseña</FormLabel>
              <Input
                name="password"
                type="password"
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
              />
            </FormControl>
            <FormControl id="confirmPassword">
              <FormLabel>Confirmar Contraseña</FormLabel>
              <Input
                name="confirmPassword"
                type="password"
                placeholder="••••••••"
                value={formData.confirmPassword}
                onChange={handleChange}
              />
            </FormControl>
            <Button
              colorScheme="blue"
              type="submit"
              width="full"
              isLoading={isSubmitting}
            >
              Registrarse
            </Button>
          </VStack>
        </form>
        <Text mt={4} textAlign="center" fontSize="sm">
          ¿Ya tienes cuenta? <a href="/login" style={{ color: "#3182ce" }}>Inicia sesión</a>
        </Text>
      </Box>
      <Toaster /> {/* Esto pinta los toasts */}
    </Box>
  );
};

export default Register;