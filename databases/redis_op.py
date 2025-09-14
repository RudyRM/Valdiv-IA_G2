import redis

opt_array = ['1','2','3','4','5','6','0']

def spacing():
    print("=" * 30)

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


def add_place(name, street, type_org, days, opening, closing, description):
    spacing()
    r = redis_conection()
    # Codigo de subida va aqui
    r.hset(f'local:{name}','calle',street)
    r.hset(f'local:{name}','tipo_local',type_org)
    r.hset(f'local:{name}','dias',days)
    r.hset(f'local:{name}','apertura',opening)
    r.hset(f'local:{name}','cierre',closing)
    r.hset(f'local:{name}','descripcion',description)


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
            case 1:
                name        = input("Nombre             : ")


                street      = input("Calle              : ")


                type_org    = input("Tipo de local      : ")


                days        = input("Dias abierto       : ")


                opening     = input("Hora de apertura   : ")


                closing     = input("Hora de cierre     : ")

                check_len = True
                while(check_len):
                    description = input("Descripcion breve  : ")
                    if len(description) > 100:
                        print("ERROR! descripcion muy larga")
                    else:
                        check_len = False

                add_place(name,street,type_org,days,opening,closing,description)
                
                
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
 

