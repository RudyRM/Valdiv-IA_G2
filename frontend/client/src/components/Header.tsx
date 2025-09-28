import { Box, Text } from "@chakra-ui/react";

const Header: React.FC = () => {
  return (
    <Box
      h="70px"
      borderBottom="1px solid"
      borderColor="gray.200"
      px={6}
      display="flex"
      alignItems="center"
      justifyContent="space-between"
      bg="gray.50"
    >
      <Text fontSize="4xl" fontWeight="bold" color="green">
        ValdivIA
      </Text>
    </Box>
  );
};

export default Header;
