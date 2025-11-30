import { Code, SegmentGroup,AbsoluteCenter, Grid, GridItem, HStack, Box} from "@chakra-ui/react"
import { useState } from "react"
import Header from "../../components/Header"
import { FiUser, FiFilePlus, FiFileMinus, FiFileText, FiCheckCircle, FiAlertTriangle} from "react-icons/fi";


const Demo = () => {
  const [value, setValue] = useState<string|null>("React")

  return (
    <Grid templateAreas={`"header header"
                          "nav main"`}
          templateColumns="250px 1fr" 
          templateRows="60px 1fr"
          height="100vh"
          >
      <GridItem area="header">
        <Header></Header>
      </GridItem>
      <GridItem area="nav" background="gray.100">
          <SegmentGroup.Root defaultValue="React" 
              css={{

                "& [data-state='checked']": {
                backgroundColor: "#4ade80",
                color: "white"
              }}}
              orientation="vertical"
              width="full"
              height="full"
              shadow="md"
              value={value}
              onValueChange={(e) => setValue(e.value)}
          >
            <SegmentGroup.Indicator />
            {frameworks.map((frame)=> 
              <SegmentGroup.Item key={frame.label} value={frame.value}>
                <SegmentGroup.ItemText>
                  {frame.label}
                </SegmentGroup.ItemText>
                <SegmentGroup.ItemHiddenInput/>
              </SegmentGroup.Item>
            )}
          </SegmentGroup.Root>

      </GridItem>
      <GridItem area="main" borderBlockColor="gray.100">
        <Box position="relative" h="full" w="full" flex="1">
          <AbsoluteCenter>
              {value && components[value]?.()}
          </AbsoluteCenter>
        </Box>
      </GridItem>
    </Grid>
  )
}

const frameworks =
  [
    { label: <HStack><FiUser/>Usuarios</HStack>, value: "user"},
    { label: <HStack><FiFilePlus/>Agregar Local</HStack>, value: "add"},
    { label: <HStack><FiFileText/>Modificar local</HStack>, value: "mod"},
    { label: <HStack><FiFileMinus/>Eliminar local</HStack>, value: "del"},
    { label: <HStack><FiCheckCircle/>Datos por verificar</HStack>, value:"ver"}
  ]

const components = {
  user: () => <Box h="100px" w="300px" background="gray.100" shadow="md" borderRadius="md"><AbsoluteCenter><FiAlertTriangle/>Usuarios en construccion</AbsoluteCenter></Box>,
  add: () => <Box h="100px" w="300px" background="gray.100" shadow="md" borderRadius="md"><AbsoluteCenter><FiAlertTriangle/>Agregar en construccion</AbsoluteCenter></Box>,
  mod: () => <Box h="100px" w="300px" background="gray.100" shadow="md" borderRadius="md"><AbsoluteCenter><FiAlertTriangle/>Modificar en construccion</AbsoluteCenter></Box>,
  del: () => <Box h="100px" w="300px" background="gray.100" shadow="md" borderRadius="md"><AbsoluteCenter><FiAlertTriangle/>Eliminar en construccion</AbsoluteCenter></Box>,
  ver: () => <Box h="100px" w="300px" background="gray.100" shadow="md" borderRadius="md"><AbsoluteCenter><FiAlertTriangle/>Verificacion en construccion</AbsoluteCenter></Box>
}

export default Demo;