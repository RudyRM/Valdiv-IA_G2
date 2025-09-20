import { Button, Container, Heading, HStack, VStack } from '@chakra-ui/react';
import React from 'react';
import { Link } from 'react-router-dom';

const Home: React.FC = () => {
  return (
    <Container minH="100vh" display="flex" alignItems="center" justifyContent="center">
      <VStack gap={12}>

        <Heading size="5xl" color="black">
          Valdiv-IA
        </Heading>

        <HStack gap={40}justify="center">
          <Button as={Link} to="/chat" bg="green" size="2xl">
            Ir al Chat
          </Button>

          <Button as={Link} to="/user" bg="green" size="2xl">
            Usuario
          </Button>

        </HStack>
      </VStack>

    </Container>
  );
};

export default Home;