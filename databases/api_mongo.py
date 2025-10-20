from fastapi import FastAPI
from local_event_op import print_all, print_all_events, print_all_places, print_event, print_place, add_place, add_event, delete_all, delete_all_events, delete_all_places, delete_event, delete_place, upload_mod

app = FastAPI()

@app.get("/")
def default_op():
    return {"message": "Hola, Esta esla API de Valdiv_IA de mongoDB"}

### Mostrar los datos
## Envia todos los elementos de la base de datos
@app.get("/mostrar")
def mostrar_todo():
    data = print_all()
    return data

## Envia todos los locales
@app.get("/mostrar/locales")
def mostrar_todos_locales():
    data = print_all_places()
    return data

## Envia todas las instancias de local con el mismo nombre ingresado
@app.get("/mostrar/locales/{nombre_local}")
def mostrar_local(nombre_local : str):
    data = print_place(nombre_local)
    return data

## Envia todos los eventos
@app.get("/mostrar/eventos")
def mostrar_todos_eventos():
    data = print_all_events()
    return data

## Envia todos las instancias de evento con el mismo nombre ingresado
@app.get("/mostrar/eventos/{nombre_evento}")
def mostrar_evento(nombre_evento:str):
    data = print_event(nombre_evento)
    return data

###Subir los datos a la bdd en mongoDB
## Sube un local
@app.post("/subir/locales")
def sube_local(local:dict):
    check = add_place(local)
    return {"estado" : check}

## Sube un evento
@app.post("/subir/eventos")
def sube_evento(evento:dict):
    check = add_event(evento)
    return {"estado" : check}

### Borrar los datos de la bdd en mongoDB
## Elimina todos los datos
@app.post("/eliminar")
def eliminar_todo():
    check = delete_all()
    return {"estado" : check}

## Elimina todos los locales
@app.post("/eliminar/locales")
def eliminar_todos_locales():
    check = delete_all_places()
    return {"estado" : check}

## Elimina todas las instancias de local que tengan el mismo nombre
@app.post("/eliminar/locales/{nombre_local}")
def eliminar_local(nombre_local:str):
    check = delete_place(nombre_local)
    return {"estado" : check}

## Elimina todos los eventos
@app.post("/eliminar/eventos")
def eliminar_todos_locales():
    check = delete_all_events()
    return {"estado" : check}

## Elimina todas las instancias de eventos que compartan el mismo nombre
@app.post("/eliminar/eventos/{nombre_evento}")
def eliminat_evento(nombre_evento:str):
    check = delete_event(nombre_evento)
    return {"estado" : check}

### Modificar elemento
## Modificar local
@app.post("/modificar/locales/{nombre_evento}")
def modificar_lugar(local:dict):
    check = upload_mod(local,'Locales')
    return check

## Modificar evento
@app.post("/modificar/eventos/{nombre_evento}")
def modificar_evento(evento:dict):
    check = upload_mod(evento,'Eventos')
    return check