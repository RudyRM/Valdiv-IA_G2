import { Center, SegmentGroup,AbsoluteCenter, Grid, GridItem, HStack, Box} from "@chakra-ui/react"
import { useState } from "react"
import Header from "../../components/Header"
import UserTablePer from "../../components/UserTablePer";
import UserTableMod from "../../components/UserTableMod";
import UserTableDel from "../../components/UserTableDel";
import LocalUpload from "../../components/LocalUpload";
import LocalTableDel from "../../components/LocalTableDel";
import LocalTableMod from "../../components/LocalTableMod";
import LocalTableVer from "../../components/LocalTableVer"; 
import { FiUserCheck, FiUserX, FiUsers, FiFilePlus, FiFileMinus, FiFileText, FiCheckCircle, FiTool} from "react-icons/fi";


const Admin_page = () => {
  const [value, setValue] = useState<string|null>("React")

  return (
    <Grid templateAreas={`"header header admin"
                          "nav main main"`}
          templateColumns="250px 6fr 1fr" 
          templateRows="60px 1fr"
          height="100vh"
          >
      <GridItem area="header">
        <Header/>
      </GridItem>
      <GridItem area="admin" borderBottom="1px solid" borderColor="gray.100" display="flex" alignItems="center">
        <HStack><FiTool/>Administrador</HStack>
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
    { label: <HStack><FiFileText/>Modificar local</HStack>, value: "local_mod"},
    { label: <HStack><FiFileMinus/>Eliminar local</HStack>, value: "local_del"},
    { label: <HStack><FiCheckCircle/>Datos por verificar</HStack>, value:"local_ver"}
  ]

const components = {
  per_user: () => <UserTablePer/>,
  mod_user: () => <UserTableMod/>,
  del_user: () => <UserTableDel/>,
  add_local: () => <LocalUpload/>,
  local_mod: () => <LocalTableMod/>,
  local_del: () => <LocalTableDel/>,
  local_ver: () => <LocalTableVer/>
}

export default Admin_page;