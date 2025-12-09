import { Code, SegmentGroup,AbsoluteCenter, Grid, GridItem, HStack, Box} from "@chakra-ui/react"
import { useState } from "react"
import Header from "../../components/Header"
import UserTablePer from "../../components/UserTablePer";
import UserTableMod from "../../components/UserTableMod";
import UserTableDel from "../../components/UserTableDel";
import LocalUpload from "../../components/LocalUpload";
import { FiUserCheck, FiUserX, FiUsers, FiFilePlus, FiFileMinus, FiFileText, FiCheckCircle, FiAlertTriangle} from "react-icons/fi";


const Admin = () => {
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
    { label: <HStack><FiUserCheck/>Permisos de usuarios</HStack>, value: "per_user"},
    { label: <HStack><FiUsers/>Modificar de usuarios</HStack>, value: "mod_user"},
    { label: <HStack><FiUserX/>Eliminar de usuarios</HStack>, value: "del_user"},
    { label: <HStack><FiFilePlus/>Agregar Local</HStack>, value: "add_local"},
    { label: <HStack><FiFileText/>Modificar local</HStack>, value: "mod"},
    { label: <HStack><FiFileMinus/>Eliminar local</HStack>, value: "del"},
    { label: <HStack><FiCheckCircle/>Datos por verificar</HStack>, value:"ver"}
  ]

const components = {
  per_user: () => <UserTablePer/>,
  mod_user: () => <UserTableMod/>,
  del_user: () => <UserTableDel/>,
  add_local: () => <LocalUpload/>,
  mod: () => <Box h="100px" w="300px" background="gray.100" shadow="md" borderRadius="md"><AbsoluteCenter><FiAlertTriangle size="lg"/>Modificar en construccion</AbsoluteCenter></Box>,
  del: () => <Box h="100px" w="300px" background="gray.100" shadow="md" borderRadius="md"><AbsoluteCenter><FiAlertTriangle size="lg"/>Eliminar en construccion</AbsoluteCenter></Box>,
  ver: () => <Box h="100px" w="300px" background="gray.100" shadow="md" borderRadius="md"><AbsoluteCenter><FiAlertTriangle size="lg"/>Verificacion en construccion</AbsoluteCenter></Box>
}

export default Admin;