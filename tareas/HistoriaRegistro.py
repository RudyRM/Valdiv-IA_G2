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

    # Esperar Carga Pagina
    wait = WebDriverWait(driver, 10)
    boton_registro = wait.until(EC.element_to_be_clickable((By.LINK_TEXT, "Registro")))
    time.sleep(3)

    # Hacer click en registro
    boton_registro.click()
    time.sleep(3)


    # Nombre completo
    nombre = wait.until(EC.presence_of_element_located((By.XPATH, "//input[@placeholder='Nombre completo']")))
    nombre.send_keys("prueba1")
    time.sleep(3)

    # Correo
    correo = driver.find_element(By.XPATH, "//input[@placeholder='correo@ejemplo.com']")
    correo.send_keys("prueba1@gmail.com")
    time.sleep(3)

    # Contraseña
    pass1 = driver.find_element(By.XPATH, "//input[@placeholder='**********']")
    pass1.send_keys("87654321")
    time.sleep(3)

    # Repetir contraseña
    pass2 = driver.find_element(By.XPATH, "//input[@placeholder='Repite tu contraseña']")
    pass2.send_keys("87654321")
    time.sleep(3)

    # Click en registrarse
    boton_final = driver.find_element(By.XPATH, "//button[contains(text(), 'Registrarse')]")
    
    print("Enviando formulario")
    time.sleep(1)
    boton_final.click()

except Exception as e:
    print(f"No se pudo apretar el botón: {e}")