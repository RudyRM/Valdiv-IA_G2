import React from 'react'
import {
  Box,
  Flex,
  Heading,
  Input,
  Button,
  Stack,
  Text,
  Container,
  Center, 
} from '@chakra-ui/react'
import { motion } from 'framer-motion'
import Navbar from '../../components/Navbar'
import loboMarino from '../../assets/lobo-registrando.png'
import { Link } from 'react-router-dom'

const MotionBox = motion.create(Box)

export default function Register() {
  const bg = 'gray.50'
  const formBg = 'white'

  return (
    <>
      <Navbar />
      <Container maxW={'6xl'} py={{ base: 12, md: 24 }}>
        <Stack
          spacing={{ base: 10, md: 16 }}
          direction={{ base: 'column', md: 'row' }}
          align={'center'}
          justify={'space-between'}
        >
          {/* LEFT SIDE: REGISTER FORM */}
          <Flex
            flex={1}
            bg={formBg}
            borderRadius={'2xl'}
            boxShadow={'2xl'}
            p={{ base: 8, md: 12 }}
            direction={'column'}
            justify={'center'}
            align={'center'}
          >
            <Heading
              mb={6}
              fontWeight={700}
              fontSize={{ base: '3xl', md: '4xl' }}
              color={'green.500'}
            >
              Crear cuenta
            </Heading>

            <Text color={'gray.500'} mb={8} textAlign="center">
              Regístrate para comenzar a explorar Valdivia al instante con tu asistente virtual.
            </Text>

            <Stack spacing={4} w={'100%'} maxW={'md'}>
              <Input
                placeholder="Nombre completo"
                type="text"
                variant="filled"
                bg="gray.100"
                _focus={{ bg: 'gray.200' }}
              />
              <Input
                placeholder="correo@ejemplo.com"
                type="email"
                variant="filled"
                bg="gray.100"
                _focus={{ bg: 'gray.200' }}
              />
              <Input
                placeholder="**********"
                type="password"
                variant="filled"
                bg="gray.100"
                _focus={{ bg: 'gray.200' }}
              />
              <Input
                placeholder="Repite tu contraseña"
                type="password"
                variant="filled"
                bg="gray.100"
                _focus={{ bg: 'gray.200' }}
              />
              <Button
                colorScheme="green"
                bg="green.400"
                size="lg"
                rounded="full"
                _hover={{ bg: 'green.500' }}
              >
                Registrarse
              </Button>
            </Stack>

            <Text mt={6} fontSize="sm" color="gray.500">
              ¿Ya tienes una cuenta?{' '}
              <Button as={Link} variant="link" colorScheme="green" size="sm" to='/login'>
                Inicia sesión
              </Button>
            </Text>
          </Flex>

          {/* RIGHT SIDE: ANIMATED LOBO MARINO */}
          <Center flex={1}>
            <MotionBox
              w={{ base: '250px', md: '350px' }}
              h={{ base: '250px', md: '350px' }}
              borderRadius={'full'}
              overflow="hidden"
              bgGradient="radial(circle at center, #38A169, #2F855A)"
              display="flex"
              alignItems="center"
              justifyContent="center"
              boxShadow="2xl"
              animate={{
                y: [0, -15, 0],
                rotate: [0, 2, -2, 0],
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                repeatType: 'loop',
                ease: 'easeInOut',
              }}
            >
              <Box
                as="img"
                src={loboMarino}
                alt="Mascota lobo marino"
                w="100%"
                h="100%"
                objectFit="contain"
              />
            </MotionBox>
          </Center>
        </Stack>
      </Container>
    </>
  )
}
