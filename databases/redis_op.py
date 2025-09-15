import redis
import requests
import time
import datetime

opt_array = ['1','2','3','4','5','6','0']
opt_yn_array = ['SI','Si','si','s','NO','No','no','n']
type_org_array = ['Restaurantes','Negocios','Supermercados','Shopping','Plaza','Lugar turistico','Mecanicos','Salud','Mall','Otros']

def spacing():
    print("=" * 30)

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

def redis_conection():
    #Establece coneccion
    r = redis.Redis(
        host='redis-13495.c16.us-east-1-3.ec2.redns.redis-cloud.com',
        port=13495,
        decode_responses=True,
        username="default",
        password="bX2otWC7A9zJFQKSZFTCZ0ANk6NoL5EY",
    )

    r.set('foo','bar')
    
    result = r.get('foo')
    if(result != "bar"):
        print("No se ha podido conectar a la base de datos de redis")
        exit()

    r.delete('foo')

    return r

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


def add_place(name, street, type_org, days, opening, closing,link, description):
    spacing()
    r = redis_conection()
    # Codigo de subida va aqui
    date_update = datetime.datetime.now()
    date_update = date_update.strftime("%d/%m/%y - %H:%M:%S")

    r.hset(f'local:{name}','calle',street)
    r.hset(f'local:{name}','tipo_local',type_org)
    r.hset(f'local:{name}','dias',days)
    r.hset(f'local:{name}','apertura',opening)
    r.hset(f'local:{name}','cierre',closing)
    r.hset(f'local:{name}','links',link)
    r.hset(f'local:{name}','descripcion',description)
    r.hset(f'local:{name}','update',str(date_update))


def mod_place():
    spacing()
    r = redis_conection()
    # Codigo de subida va aqui


def add_event():
    spacing()
    r = redis_conection()
    # Codigo de subida va aqui


def mod_event():
    spacing()
    r = redis_conection()
    # Codigo de subida va aqui

def print_all():
    spacing()
    r = redis_conection()
    
    # Obtener todas las claves
    todas_las_claves = r.keys('*')
    hashes_encontrados = []
    
    # Filtrar solo los hashes
    for clave in todas_las_claves:
        if r.type(clave) == 'hash':
            hashes_encontrados.append(clave)
    
    if not hashes_encontrados:
        print("❌ No se encontraron hashes en la base de datos")
        return
    
    print(f"Total de hashes encontrados: {len(hashes_encontrados)}")
    print()
    
    # Agrupar hashes por prefijo
    grupos = {}
    for hash_key in hashes_encontrados:
        prefijo = hash_key.split(':')[0] if ':' in hash_key else 'sin_prefijo'
        if prefijo not in grupos:
            grupos[prefijo] = []
        grupos[prefijo].append(hash_key)
    
    # Mostrar por grupos
    for prefijo, claves in sorted(grupos.items()):
        print(f"📁 GRUPO: {prefijo.upper()} ({len(claves)} hashes)")
        print("=" * 50)
        
        for clave in sorted(claves):
            hash_data = r.hgetall(clave)
            print(f"\n🔑 {clave}")
            
            # Mostrar campos organizadamente
            if hash_data:
                #Muestra campos
                otros_campos = {k: v for k, v in hash_data.items()}
                if otros_campos:
                    print("Campos:")
                    for campo, valor in sorted(otros_campos.items()):
                        # Truncar valores muy largos
                        valor_mostrar = valor if len(str(valor)) <= 100 else str(valor)[:100] + "..."
                        print(f"      • {campo}: {valor_mostrar}")
            else:
                print("   ⚠️  Hash vacío")
            
            print("-" * 30)
        print()


def delete_all():
    spacing()
    r = redis_conection()

    # Codigo de subida va aqui
    #Elimina todos los datos dentro de la base de datos
    keys = r.keys("local:*")
    if(keys):
        print(f"Borrando {len(keys)} locales")
        r.delete(*keys)
        print("Locales borrados")

    
    keys = r.keys("evento:*")
    if(keys):
        print(f"Borrando {len(keys)} eventos")
        r.delete(*keys)
        print("Eventos borrados")

    keys = r.keys("*")
    if(keys):
        print(f"Borrando {len(keys)} elementos restantes")
        r.delete(*keys)
        print("Otros borrados")




if __name__ == "__main__":
    
    check = True
    r = redis_conection()

    while(check):
        spacing()
        print()
        print("Opciones menu:")
        print("1.- Agregar lugar")
        print("2.- Modificar lugar")
        print("3.- Agregar evento")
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
                days        = input("\Dias abierto                   : ")

                #Agrega la hora a la que abre
                opening     = input("\Hora de apertura               : ")

                #Agrega la hora a la que se ciera
                closing     = input("Hora de cierre                 : ")

                #Agrega links, preguntando si quiere o no agregarlos
                
                link_array = []

                message     =       "¿Desea agregar link?(Si/No)    :"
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
                    description = input("Descripcion breve  : ")
                    if len(description) > 100:
                        print("ERROR! descripcion muy larga")
                    else:
                        check_len = False

                add_place(name,street,type_org,days,opening,closing,link,description)

            case 2:
                spacing()
                print()
                print("⚠️ EN CONSTRUCCION ⚠️")
                print()
                spacing()
                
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
                delete_all()
                
            case 0:
                spacing()
                print()
                print("Saliendo")
                print()
                spacing()

                check = False

    r.close()
 

