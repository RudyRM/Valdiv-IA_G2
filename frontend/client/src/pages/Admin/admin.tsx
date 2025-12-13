import { VStack, Text, Box, Field, Input, AbsoluteCenter, Button} from "@chakra-ui/react";
import { Link } from "react-router-dom";


const Admin = () => {
    return(
        <AbsoluteCenter>
            <Box h="80vh" w="80vh" borderRadius="md" display="flex" alignItems="center" shadow="md" backgroundColor="gray.100">
                <VStack padding={10}  align="center" justify="center" w="full">
                        <Text fontSize="10vh" fontWeight="700" letterSpacing="-0.025em">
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
                        <Text fontSize="3vh" fontWeight="550">Administrador</Text>
                        <Field.Root padding={5} >
                            <Field.Label >Nombre de cuenta</Field.Label>
                            <Input placeholder="Admin" backgroundColor="gray.50" />
                        </Field.Root>
                        <Field.Root paddingBottom={5} paddingX={5}>
                            <Field.Label>Contraseña</Field.Label>
                            <Input backgroundColor="gray.50" placeholder="Admin" />
                        </Field.Root>
                        <Button as={Link} to='/admin_page' variant={'link'} backgroundColor="green.400" color="white">
                            Ingresar
                        </Button>
                </VStack>
            </Box>
        </AbsoluteCenter>
    )

}

export default Admin