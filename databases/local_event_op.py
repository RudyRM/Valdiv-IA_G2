
import requests
import time
import datetime
from pymongo.mongo_client import MongoClient
from pymongo.server_api import ServerApi

opt_array = ['1','2','3','4','5','6','0']
opt_yn_array = ['SI','Si','si','s','NO','No','no','n']
type_org_array = ['Restaurantes','Negocios','Supermercados','Shopping','Plaza','Lugar turistico','Mecanicos','Salud','Mall','Otros']

def spacing():
    print("=" * 30)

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


## Agrega una local a la base de datos
def add_place(name, street, type_org, days, opening, closing,link, description):
    spacing()

    db = connect_mongo()
    
    try:
        collection = db['Locales']
        print("Se encontro coleccion")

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

        collection.insert_one(data_local)
        print("Se ha subido los datos")
    except:
        print("ERROR! no se encontro coleccion")
    

    


def mod_place():
    spacing()



def add_event(name, street, days, opening, closing,link, description):
    spacing()

    db = connect_mongo()

    try:
        collection = db['Eventos']
        print("Se encontro coleccion")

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
        
        collection.insert_one(data_evento)
        print("Se ha subido los datos")
    except:
        print("ERROR! no se encontro coleccion")
    

    


def mod_event():
    spacing()


def print_all():
    spacing()

    db = connect_mongo()

    collection = db['Locales']

    local_count= collection.count_documents({})
    if local_count > 0:
        local_list= collection.find()
        count = 1
        print("\nLista de locales:")
        for i in local_list:
            print(f"{count} : {i}")
            count += 1
    else:
        print("\nNo se encontraron locales")
    
    collection = db['Eventos']

    evento_count= collection.count_documents({})
    evento_list= collection.find()
    count = 1

    if evento_count > 0:
        evento_list= collection.find()
        count = 1
        print("\nLista de eventos:")
        for i in evento_list:
            print(f"{count} : {i}")
            count += 1
    else:
        print("\nNo se encontraron eventos")

    
    


def delete_all():
    spacing()
    




if __name__ == "__main__":
    
    check = True

    

    while(check):
        spacing()
        print()
        print("Opciones menu:")
        print("1.- Agregar lugar")
        print("2.- Agregar evento")
        print("3.- Modificar lugar")
        print("4.- Modificar evento")
        print("5.- Mostrar todo")
        print("6.- Eliminar todo")
        print()
        print("0.- Salir")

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

                add_place(name,street,type_org,days,opening,closing,link,description)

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

                add_event(name, street, days, opening, closing,link, description)

            case 3:
                spacing()
                print()
                print("⚠️ EN CONSTRUCCION ⚠️")
                print()
                spacing()
                
            case 4:
                spacing()
                print()
                print("⚠️ EN CONSTRUCCION ⚠️")
                print()
                spacing()
                
            case 5:
                print_all()
                
            case 6:
                spacing()
                print()
                print("⚠️ EN CONSTRUCCION ⚠️")
                print()
                spacing()
                
                
            case 0:
                spacing()
                print()
                print("Saliendo")
                print()
                spacing()

                check = False
