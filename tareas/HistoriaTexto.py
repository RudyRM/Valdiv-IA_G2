from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium import webdriver
from selenium.webdriver.firefox.service import Service
from selenium.webdriver.firefox.options import Options
from selenium.webdriver.common.by import By
import time

ruta_driver = "/home/rudy/Selenium/geckodriver"
ruta_perfil = "/home/rudy/selenium_profile"
servicio = Service(ruta_driver)

options = Options()
options.add_argument("-profile")
options.add_argument(ruta_perfil)

options.add_argument("-no-remote")
options.add_argument("-new-instance")
driver = webdriver.Firefox(service=servicio, options=options)
driver.maximize_window()

try:
    driver.get("http://localhost:3005/") 

    # Esperar Carga de Pagina
    wait = WebDriverWait(driver, 10)
    boton_registro = wait.until(EC.element_to_be_clickable((By.LINK_TEXT, "Login")))
    time.sleep(2)

    # Hacer click
    boton_registro.click()
    time.sleep(2)

    # Correo
    correo = driver.find_element(By.XPATH, "//input[@placeholder='correo@ejemplo.com']")
    correo.send_keys("prueba1@gmail.com")
    time.sleep(2)

    # Contraseña
    pass1 = driver.find_element(By.XPATH, "//input[@placeholder='**********']")
    pass1.send_keys("87654321")
    time.sleep(2)

    # Click al boton de entrar
    boton_final = driver.find_element(By.XPATH, "//button[contains(text(), 'Entrar')]")
    boton_final.click()
    

    print("Esperando a que cargue el chat")
    input_chat = wait.until(EC.presence_of_element_located((By.XPATH, "//textarea[@placeholder='Escribe tu mensaje...']")))
    
    # Escribir la pregunta
    mensaje = "que restaurantes hay en valdivia"
    time.sleep(1)
    input_chat.send_keys(Keys.SPACE + Keys.BACKSPACE)
    time.sleep(1)
    print(f"Escribiendo mensaje: {mensaje}")
    input_chat.send_keys(mensaje)
    time.sleep(2) # Pausa para ver el texto
    boton_enviar = driver.find_element(By.XPATH, "//button[.//svg and contains(@class, 'bg-green')]")
        
    driver.execute_script("arguments[0].click();", boton_enviar)
    print("¡Botón clickeado con éxito!")

    # Esperar respuesta de la IA
    time.sleep(30)

    time.sleep(1)

    print("¡Prueba de registro enviada!")

except:
    input_chat.send_keys(Keys.CONTROL + Keys.ENTER)
    print("Enviado con CTRL+ENTER para evitar el salto de línea.")