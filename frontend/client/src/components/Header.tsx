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
      <Text 
        fontSize="xl" 
        fontWeight="700" 
        color="green.800"
        letterSpacing="-0.025em"
        fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif"
      >
        ValdivIA
      </Text>
    </Box>
  );
};

export default Header;