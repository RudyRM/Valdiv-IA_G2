import {Grid, Button, FileUpload, GridItem, Box, Center, Flex} from "@chakra-ui/react"
import { useState, useEffect, useMemo } from "react"
import { FiFilePlus, FiUpload } from "react-icons/fi"

const LocalUpload = () => {
    return (
        <Flex backgroundColor="gray.100" 
        direction="column"
        borderRadius="md"
        h="80vh"
        w="100vh">
            <Box flexBasis="75%" flexGrow="3">
                <Center>
                    <FiFilePlus size="160" color="gray.100"/>
                </Center>
            </Box>
            <Box flexBasis="25%" flexGrow="1">
                <Center>
                    <FileUpload.Root>
                        <FileUpload.HiddenInput />
                        <FileUpload.Trigger asChild>
                                <Button backgroundColor="green.400">
                                    <FiUpload/>Subir archivo
                                </Button>
                        </FileUpload.Trigger>
                        <FileUpload.List />
                    </FileUpload.Root>
                </Center>
            </Box>
        </Flex>
    )

}

export default LocalUpload;