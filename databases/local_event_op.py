
import requests
import time
import datetime
from pymongo.mongo_client import MongoClient
from pymongo.server_api import ServerApi

opt_array       = ['1','2','3','4','5','6','7','8','9','10','11','12','13','14', '0']
opt_yn_array    = ['SI','Si','si','s','NO','No','no','n']
type_org_array  = ['Restaurantes','Negocios','Supermercados','Shopping','Plaza','Lugar turistico','Mecanicos','Salud','Mall','Otros']

##Separador
def spacing():
    print("=" * 30)

##Conectarse a la base de datos en mongoDB (Sacado de la pagina oficial)
def connect_mongo():
    uri = "mongodb+srv://Admin:admin123098@valdiv-ia.cgyloye.mongodb.net/?retryWrites=true&w=majority&appName=Valdiv-IA"
    # Create a new client and connect to the server
    client = MongoClient(uri, server_api=ServerApi('1'))
    # Send a ping to confirm a successful connection
    try:
        client.admin.command('ping')
        print("Pinged your deployment. You successfully connected to MongoDB!")
    except Exception as e:
        print(e)

    try:
        db = client['Valdiv_IA_data']
        print("Se encontro base de datos")
        return db
    except:
        print("ERROR! No se encontro base de datos")
        return None

##Checkea si o no con distintas pociones
def check_opt_yn(message):
    while(True):
        print(f"Si: {opt_yn_array[:4]}")
        print(f"NO: {opt_yn_array[4:]}")
        opt_link = input(message)
        if opt_link in opt_yn_array[:4]:
            return True
        elif opt_link in opt_yn_array[4:]:
            return False
        else:
            print("ERROR! opcion incorrecta")

##Hace ping a la pagina para ver si es una pagina real
def ping_http(url, timeout=5):
    """
    Verifica si una página web responde (HTTP ping)
    """
    if not url.startswith(('http://', 'https://')):
        url = 'https://' + url
    
    try:
        start_time = time.time()
        response = requests.get(url, timeout=timeout)
        end_time = time.time()
        
        response_time = (end_time - start_time) * 1000  # En milisegundos
        
        if response.status_code == 200:
            print(f"✓ {url} responde - Status: {response.status_code} - Tiempo: {response_time:.2f}ms")
            return True
        else:
            print(f"⚠ {url} responde con status: {response.status_code}")
            return False
            
    except requests.exceptions.Timeout:
        print(f"✗ Timeout al acceder a {url}")
        return False
    except requests.exceptions.ConnectionError:
        print(f"✗ Error de conexión a {url}")
        return False
    except requests.exceptions.RequestException as e:
        print(f"✗ Error al acceder a {url}: {e}")
        return False
    
def upload_mod(data,collection_name):

    db = connect_mongo()
    collection = db[collection_name]

    try:
        print("\nSubiendo dato modificado")
        collection.insert_one(data)
        print("Subida data modificada")
        return {"estado" : True}
    except Exception as e:
        print(f"ERROR! {e}")
        return {"estado" : e}

## Agrega una local a la base de datos
def add_place(data_local):
    spacing()

    db = connect_mongo()
    
    try:
        collection = db['Locales']
        print("Se encontro coleccion")
        collection.insert_one(data_local)
        print("Se ha subido los datos")
        return True
    except Exception as e:
        print(f"ERROR! {e}")
        return False

## Modifica el local(Hacer solo si no se quiere guardare una version anterior del dato)
def mod_place(name):
    spacing()

    db = connect_mongo()

    collection = db['Locales']

    filter_place = {'nombre_local': name}
    latest_place = collection.find_one(filter_place,sort = [("_id", -1)])

    if len(latest_place) > 0:
        for i in latest_place:
            if i != "_id" and i != "update" and i != "tipo":
                print(f"{i} : {latest_place[i]}")

                message = f"\n¿Desea modificar {i}?: "
                check_yn = check_opt_yn(message)

                #mira si se quiere modificar el elemento
                if check_yn:
                    # mira si la opcion a modificar es el tipo de local
                    if i == "tipo_local":
                        check_type = True
                        while(check_type):
                            print("\nSeleccione uno de los siguientes tipos:")
                            for i in range(0,len(type_org_array)):
                                print(f"{i+1}.-{type_org_array[i]}")
                            opt_type = input("Ingrese tipo: ")
                            try:
                                type_org = type_org_array[int(opt_type) - 1]
                                check_type = False
                            except:
                                print("ERROR! opcion incorrecta")
                        latest_place["tipo_local"] = type_org
                    else:    
                        new_value = input("Ingrese nuevo valor: ")
                        latest_place[i] = new_value
                
        date_update = datetime.datetime.now()
        date_update = date_update.strftime("%d/%m/%y - %H:%M:%S")

        latest_place["update"] = str(date_update)
        del latest_place["_id"]

        check = upload_mod(latest_place, "Locales")
        return check

    else:
        print("ERROR! No se encontro elemento")

## Agrega un evento a la base de datos
def add_event(data_evento):
    spacing()

    db = connect_mongo()

    try:
        collection = db['Eventos']
        print("Se encontro coleccion")
        collection.insert_one(data_evento)
        print("Se ha subido los datos")
        return True
    except Exception as e:
        print(f"ERROR! {e}")
        return False

## Modifica el evento(Hacer solo si no se quiere guardare una version anterior del dato)
def mod_event(name):
    spacing()

    db = connect_mongo()

    collection = db['Eventos']

    filter_event = {'nombre_evento': name}
    latest_event = collection.find_one(filter_event,sort = [("_id", -1)])

    if len(latest_event) > 0:
        for i in latest_event:
            if i != "_id" and i != "update" and i != "tipo":
                print(f"{i} : {latest_event[i]}")

                message = f"\n¿Desea modificar {i}?: "
                check_yn = check_opt_yn(message)

                #mira si se quiere modificar el elemento
                if check_yn:
                    new_value = input("Ingrese nuevo valor: ")
                    latest_event[i] = new_value
                
        date_update = datetime.datetime.now()
        date_update = date_update.strftime("%d/%m/%y - %H:%M:%S")

        latest_event["update"] = str(date_update)
        del latest_event["_id"]

        check = upload_mod(latest_event, "Eventos")
        return check
    else:
        print("ERROR! No se encontro elemento")

        

## Muestra todo, locales y eventos
def print_all():
    spacing()

    aux_array= []

    all_elements = {
        "locales"   : "",
        "eventos"   : ""
    }

    db = connect_mongo()

    collection = db['Locales']

    local_count= collection.count_documents({})
    if local_count > 0:
        local_list= collection.find()
        count = 1
        print(f"\nCantidad de locales: {local_count}")
        print("Lista de locales:")
        for i in local_list:
            print(f"{count} : {i}")
            count += 1
            del i["_id"]
            aux_array.append(i)
        all_elements["locales"] = aux_array
    else:
        print("\nNo se encontraron locales")

    aux_array = []
    
    collection = db['Eventos']

    evento_count= collection.count_documents({})
    evento_list= collection.find()
    count = 1

    if evento_count > 0:
        evento_list= collection.find()
        count = 1
        print(f"\nCantidad de eventos: {evento_count}")
        print("\nLista de eventos:")
        for i in evento_list:
            print(f"{count} : {i}")
            count += 1
            del i["_id"]
            aux_array.append(i)
        all_elements["eventos"] = aux_array
    else:
        print("\nNo se encontraron eventos")

    return all_elements

## Muestra todos los locales
def print_all_places():
    spacing()
    db = connect_mongo()

    collection = db['Locales']

    aux_array = []

    local_count= collection.count_documents({})
    if local_count > 0:
        local_list= collection.find()
        count = 1
        print(f"\nCantidad de locales: {local_count}")
        print("Lista de locales:")
        for i in local_list:
            print(f"{count} : {i}")
            count += 1
            del i["_id"]
            aux_array.append(i)
        
        return {"locales" : aux_array}
    else:
        print("\nNo se encontraron locales")
        return {"locales" : ""}

## Muestra todos los locales que tengan el mismo nombre
def print_place(name):
    spacing()
    db = connect_mongo()

    collection = db['Locales']

    aux_array = []

    filter_place = {"nombre_local" : name}

    local_count= collection.count_documents(filter_place)
    if local_count > 0:
        local_list= collection.find(filter_place)
        count = 1
        print(f"\nCantidad de instancias del local: {local_count}")
        print("Lista de instancias del local:")
        for i in local_list:
            print(f"{count} : {i}")
            count += 1
            del i["_id"]
            aux_array.append(i)
        return {"locales" : aux_array}
    else:
        print("\nNo se encontraron instancias del local")
        return {"locales" : ""}

## Muestra todos los eventos
def print_all_events():
    spacing()

    db = connect_mongo()

    aux_array = []

    collection = db['Eventos']

    evento_count= collection.count_documents({})
    evento_list= collection.find()
    count = 1

    if evento_count > 0:
        evento_list= collection.find()
        count = 1
        print(f"\nCantidad de eventos: {evento_count}")
        print("\nLista de eventos:")
        for i in evento_list:
            print(f"{count} : {i}")
            count += 1
            del i["_id"]
            aux_array.append(i)
        return  {"eventos" : aux_array}
    else:
        print("\nNo se encontraron eventos")
        return {"eventos" : ""}

## Muestra todos los eventos que tienen el mismo nombre
def print_event(name):
    spacing()

    db = connect_mongo()

    aux_array = []

    collection = db['Eventos']

    filter_event = {"nombre_evento" : name}

    evento_count= collection.count_documents(filter_event)
    count = 1

    if evento_count > 0:
        evento_list= collection.find(filter_event)
        count = 1
        print(f"\nCantidad de instancias del evento: {evento_count}")
        print("\nLista de instancias de evento:")
        for i in evento_list:
            print(f"{count} : {i}")
            count += 1
            del i["_id"]
            aux_array.append(i)
        return {"eventos" : aux_array}
    else:
        print("\nNo se encontraron instancias de evento")
        return {"evento" : ""}



## Borra todo, locales y eventos
def delete_all():
    db = connect_mongo()
    collection = db['Locales']

    print("\nBorrando locales")

    try:
        result = collection.delete_many({})
        if result.deleted_count == 0:
            print("No hay locales para eliminar")
        else:
            print(f"\nSe han borrado {result.deleted_count} locales")
    except Exception as e:
        print(f"ERROR! {e}")
        return e

    collection = db['Eventos']

    print("\nBorrando eventos")

    try:
        result = collection.delete_many({})
        if result.deleted_count == 0:
            print("No hay eventos para eliminar")
        else:
            print(f"\nSe han borrado {result.deleted_count} eventos")
    except Exception as e:
        print(f"ERROR! {e}")
        return e
    
    return True

## Borra todos los locales
def delete_all_places():
    spacing()

    db = connect_mongo()
    collection = db['Locales']

    print("\nBorrando locales")

    try:
        result = collection.delete_many({""})
        if result.deleted_count == 0:
            print("No hay locales para eliminar")
            return False
        else:
            print(f"\nSe han borrado {result.deleted_count} locales")
            return True
    except Exception as e:
        print(f"ERROR! {e}")
        return e

## Borra todos los lugares que tengan el nombre ingresado
def delete_place(name):
    spacing()
    db = connect_mongo()
    collection = db['Locales']

    print("\nBorrando locales")

    try:
        result = collection.delete_many({"nombre_local": name})
        if result.deleted_count == 0:
            print("No se encontro el local")
            return False
        else:
            print(f"\nSe han borrado {result.deleted_count} instancias del local")
            return True
    except Exception as e:
        print(f"ERROR! {e}")
        return e

## Borra todos los eventos
def delete_all_events():
    spacing()

    db = connect_mongo()
    collection = db['Eventos']

    print("\nBorrando eventos")

    try:
        result = collection.delete_many({})
        if result.deleted_count == 0:
            print("No hay eventos para eliminar")
            return False
        else:
            print(f"\nSe han borrado {result.deleted_count} eventos")
            return True
    except Exception as e:
        print(f"ERROR! {e}")
        return e

## Borra todos los eventos que tengan el nombre ingresado
def delete_event(name):
    spacing()

    db = connect_mongo()
    collection = db['Eventos']

    print("\nBorrando eventos")

    try:
        result = collection.delete_many({"nombre_evento" : name})
        if result.deleted_count == 0:
            print("No se encontro el local")
            return False
        else:
            print(f"\nSe han borrado {result.deleted_count} instancias del event")
            return True
    except Exception as e:
        print(f"ERROR! {e}")
        return e
    
## Funcion principal y menu    
if __name__ == "__main__":
    
    check = True

    while(check):
        spacing()
        print()
        print("Opciones menu:")
        print("\n1.-  Agregar local")
        print("2.-  Agregar evento")
        print("3.-  Modificar local")
        print("4.-  Modificar evento")
        print("\n5.-  Mostrar todo")
        print("6.-  Mostrar todos los locales")
        print("7.-  Mostrar local")
        print("8.-  Mostrar todos los eventos")
        print("9.-  Mostrar evento")
        print("\n10.- Eliminar todo")
        print("11.- Eliminar todos los locales")
        print("12.- Eliminar local")
        print("13.- Eliminar todos los eventos")
        print("14.- Eliminar evento")

        print("\n0.- Salir")

        opt = input("Ingrese opcion: ")
        check_opt = True

        while(check_opt):
            if opt not in opt_array:
                print("ERROR! Ingrese una opcion valida")
                opt = input("Ingrese opcion: ")
            else:
                print("Opcion correcta")
                check_opt = False
                print()

        opt = int(opt)

        match(opt):
            case 1: #Agrega un nuevo local
                #Agrega nombre
                name        = input("\nNombre                         : ")

                #Agrega Calle
                street      = input("\nCalle                          : ")
                
                #Agrega tipo de local


                check_type = True
                while(check_type):
                    print("\nSeleccione uno de los siguientes tipos:")
                    for i in range(0,len(type_org_array)):
                        print(f"{i+1}.-{type_org_array[i]}")
                    opt_type = input("Ingrese tipo: ")
                    try:
                        type_org = type_org_array[int(opt_type) - 1]
                        check_type = False
                    except:
                        print("ERROR! opcion incorrecta")

                #Agrega dias en los que esta abierto el local
                days        = input("\nDias abierto                   : ")

                #Agrega la hora a la que abre
                opening     = input("\nHora de apertura               : ")

                #Agrega la hora a la que se ciera
                closing     = input("\nHora de cierre                 : ")

                #Agrega links, preguntando si quiere o no agregarlos
                
                link_array = []

                message     =       "\n¿Desea agregar link?(Si/No)    :"
                check_add_link = check_opt_yn(message)
                
                while(check_add_link):
                    link = input("Ingrese link      : ")
                    check_link = ping_http(link)

                    if check_link:
                        print("Link encontrado")
                        link_array.append(link)
                        message = "Desea agregar otro link?(Si/No)   : "
                        check_add_link = check_opt_yn(message)

                    else:
                        print("ERROR! Link no encontrado")
                        message = "¿Cancelar?(Si/No)   : "
                        check_add_link = check_opt_yn(message)
                    
                if len(link_array) != 0:
                    aux_str = ""
                    for i in link_array:
                        aux_str = aux_str + i + ","
                    link = aux_str[:-1]
                else:
                    link = "No link"

                #Agrega descripcion
                check_len = True
                while(check_len):
                    description = input("\nDescripcion breve  : ")
                    if len(description) > 100:
                        print("ERROR! descripcion muy larga")
                    else:
                        check_len = False

                date_update = datetime.datetime.now()
                date_update = date_update.strftime("%d/%m/%y - %H:%M:%S")


                data_local = {
                    "tipo"          : "local",
                    "nombre_local"  : name,
                    "calle"         : street,
                    "tipo_local"    : type_org,
                    "dias"          : days,
                    "apertura"      : opening,
                    "cierre"        : closing,
                    "links"         : link,
                    "descripcion"   : description,
                    "update"        : str(date_update)
                }

                add_place(data_local)
                print(f"Agregado local ({date_update})")

            case 2: #Agrega nuevo evento
                #Agrega nombre
                name        = input("\nNombre evento                  : ")

                #Agrega Calle
                street      = input("\nCalle                          : ")

                #Agrega dias en los que esta abierto el local
                days        = input("\nDias abierto                   : ")

                #Agrega la hora a la que abre
                opening     = input("\nHora de apertura               : ")

                #Agrega la hora a la que se ciera
                closing     = input("\nHora de cierre                 : ")

                #Agrega links, preguntando si quiere o no agregarlos
                
                link_array = []

                message     =       "\n¿Desea agregar link?(Si/No)    :"
                check_add_link = check_opt_yn(message)
                
                while(check_add_link):
                    link = input("Ingrese link      : ")
                    check_link = ping_http(link)

                    if check_link:
                        print("Link encontrado")
                        link_array.append(link)
                        message = "Desea agregar otro link?(Si/No)   : "
                        check_add_link = check_opt_yn(message)

                    else:
                        print("ERROR! Link no encontrado")
                        message = "¿Cancelar?(Si/No)   : "
                        check_add_link = check_opt_yn(message)
                    
                if len(link_array) != 0:
                    aux_str = ""
                    for i in link_array:
                        aux_str = aux_str + i + ","
                    link = aux_str[:-1]
                else:
                    link = "No link"

                #Agrega descripcion
                check_len = True
                while(check_len):
                    description = input("\nDescripcion breve  : ")
                    if len(description) > 100:
                        print("ERROR! descripcion muy larga")
                    else:
                        check_len = False

                
                    date_update = datetime.datetime.now()
                    date_update = date_update.strftime("%d/%m/%y - %H:%M:%S")


                    data_evento = {
                        "tipo"          : "evento",
                        "nombre_evento" : name,
                        "lugar"         : street,
                        "Fechas"        : days,
                        "apertura"      : opening,
                        "cierre"        : closing,
                        "links"         : link,
                        "descripcion"   : description,
                        "update"        : str(date_update)
                    }

                add_event(data_evento)
                print(f"Agregado evento ({date_update})")

            case 3: #Modifica local
                spacing()
                name = input("Ingrese nombre del local: ")
                mod_place(name)
                
            case 4: #Modifica evento
                spacing()
                name = input("Ingrese nombre del evento: ")
                mod_event(name)
                
            case 5: # Muestra todo
                print_all()
                
            case 6: # Muestra todos los locales
                print_all_places()
            
            case 7: # Muestra los locales que tengan el mismo nombre
                spacing()
                name = input("Ingrese nombre del local :")
                print_place(name)
            

            case 8: # Muestra todos los eventos
                print_all_events

            case 9: # Muestra eventos que tengan el mismo nombre
                spacing()
                name = input("Ingrese nombre del evento :")
                print_event(name)

            case 10: # Elimina todos los elementos
                delete_all()
                
            case 11: # Elimina todos los locales
                delete_all_places()

            case 12: # Elimina los locales que tengan el mismo ingresado
                spacing()
                name = input("Ingrese nombre del local que quiere eliminar :")
                delete_place(name)

            case 13: # Elimina todos los eventos
                delete_all_events()

            case 14: # Elimina los eventos que tenga el mismo nombre ingresado
                spacing()
                name = input("Ingrese nombre del evento que quiere eliminar :")
                delete_event(name)

            case 0:
                spacing()
                print()
                print("Saliendo")
                print()
                spacing()

                check = False
