import { Table, Button} from "@chakra-ui/react";
import { useState } from "react";

//Funcion para cambiar tipo de usuario
function changeCat(cat: string): string{
    return cat === "Usuario" ? "Colaborador" : "Usuario";
}

const UserTable = () =>{

        // Guardamos los usuarios en estado
    const [userList, setUserList] = useState(users);

    // Función para cambiar la categoría de un usuario
    const handleChangeCat = (id: number) => {
        setUserList(prev =>
        prev.map(user =>
            user.id === id ? { ...user, cat: changeCat(user.cat) } : user
        )
        );
    };

    return(
        <Table.ScrollArea h="80vh" w="80vh"  borderWidth="6px" shadow="md" borderRadius="md">
            <Table.Root
                size="sm"
                w="full"
                showColumnBorder
                borderRadius="md"
            >
                <Table.Header> {/*Nombre de los headers de las categorias*/}
                    <Table.Row>
                        <Table.ColumnHeader w="2fr">Usuario</Table.ColumnHeader>
                        <Table.ColumnHeader w="2fr">Correo</Table.ColumnHeader>
                        <Table.ColumnHeader w="1fr">Tipo de usuario</Table.ColumnHeader>
                    </Table.Row>
                </Table.Header>
                <Table.Body> {/*Elementos de la tabla */}
                    {userList.map(user=>(
                        <Table.Row key={user.id}>
                            <Table.Cell>{user.usr}</Table.Cell>
                            <Table.Cell>{user.mail}</Table.Cell>
                            <Table.Cell><Button bg="white" shadow="md" color="black" onClick={() => handleChangeCat(user.id)}>{user.cat}</Button>{/*Boton para cambiar tipo de usuario*/}</Table.Cell>
                        </Table.Row>
                        )
                    )}
                </Table.Body>
            </Table.Root>
        </Table.ScrollArea>
    )
}

 const users = [
    {id: 1,usr: "a",mail:"a@gmail.com",cat: "Usuario"},
    {id: 2,usr: "b",mail:"b@gmail.com",cat: "Usuario"},
    {id: 3,usr: "c",mail:"c@gmail.com",cat: "Colaborador"},
    {id: 4,usr: "d",mail:"d@gmail.com",cat: "Usuario"},
    {id: 5,usr: "a",mail:"a@gmail.com",cat: "Usuario"},
    {id: 6,usr: "b",mail:"b@gmail.com",cat: "Usuario"},
    {id: 7,usr: "c",mail:"c@gmail.com",cat: "Colaborador"},
    {id: 8,usr: "d",mail:"d@gmail.com",cat: "Usuario"},
    {id: 9,usr: "a",mail:"a@gmail.com",cat: "Usuario"},
    {id: 10,usr: "b",mail:"b@gmail.com",cat: "Usuario"},
    {id: 11,usr: "c",mail:"c@gmail.com",cat: "Colaborador"},
    {id: 12,usr: "d",mail:"d@gmail.com",cat: "Usuario"}
 ]

export default UserTable