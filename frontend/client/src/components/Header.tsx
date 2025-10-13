import { Box, Text } from "@chakra-ui/react";

const Header: React.FC = () => {
  return (
    <Box
      h="60px"
      borderBottom="1px solid"
      borderColor="gray.100"
      px={6}
      display="flex"
      alignItems="center"
      bg="white"
    >
      
<Text fontSize="xl" fontWeight="700" letterSpacing="-0.025em">
  Valdiv
  <Text
    as="span"
    color="green.400"
    fontWeight="extrabold"
    display="inline-block"
    _hover={{ transform: "scale(1.1)", transition: "0.2s ease" }}
  >
    IA
  </Text>
</Text>

    </Box>
  );
};

export default Header;