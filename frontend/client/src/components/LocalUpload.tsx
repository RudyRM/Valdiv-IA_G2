import { Button, FileUpload, Box} from "@chakra-ui/react"
import { useState, useEffect, useMemo } from "react"
import { FiUpload , FiUploadCloud } from "react-icons/fi"

const LocalUpload = () => {
    return (
        <FileUpload.Root w="120vh" 
        alignItems="stretch" 
        maxFiles={1} 
        borderRadius="md" >
            <FileUpload.HiddenInput />
            <FileUpload.Dropzone
            h="70vh"
            backgroundColor="gray.100"
            borderStyle="solid"
            shadow="md">
                <FiUploadCloud size="100px"
                color="gray"/>
                <FileUpload.DropzoneContent>
                <Box paddingBottom="20px">Arrastra y suelta tu archivo del local aquí</Box>
                <Box color="fg.muted">
                    <FileUpload.Root>
                        <FileUpload.HiddenInput />
                        <FileUpload.Trigger asChild>
                            <Button variant="outline" 
                            backgroundColor="green.400" 
                            color="white">
                            <FiUpload/>Sube desde tu ordenador    
                            </Button>
                        </FileUpload.Trigger>
                        <FileUpload.List />
                    </FileUpload.Root>
                </Box>
                </FileUpload.DropzoneContent>
            </FileUpload.Dropzone>
            <FileUpload.List />
        </FileUpload.Root>
    )

}

export default LocalUpload;