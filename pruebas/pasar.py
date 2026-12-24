"""Pasa las pruebas de Rochilla en un Chrome sin ventana y dice cómo han ido. Solo biblioteca estándar.

Uso, desde la carpeta del proyecto:  py pruebas/pasar.py
Sirve la carpeta en este ordenador, abre /pruebas/ en Chrome y espera a que la página mande el resultado.
Sale con 0 si todo va bien y con 1 si algo falla. En GitHub lo llama .github/workflows/pages.yml antes de publicar.
"""
import functools
import os
import pathlib
import shutil
import subprocess
import sys
import tempfile
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

RAIZ = pathlib.Path(__file__).resolve().parent.parent
ESPERA = 240
CHROMES = ["google-chrome", "chromium", "chromium-browser", "chrome",
           r"C:\Program Files\Google\Chrome\Application\chrome.exe", r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"]
llegada = threading.Event()
resultado = []


class Servidor(SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def do_POST(self):
        resultado.append(self.rfile.read(int(self.headers.get("Content-Length", 0))).decode("utf-8", "replace"))
        self.send_response(204)
        self.end_headers()
        llegada.set()


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    chrome = next((c for c in (shutil.which(x) or (x if os.path.isfile(x) else None) for x in CHROMES) if c), None)
    if not chrome:
        print("No encuentro Chrome ni Edge")
        return 1
    srv = ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Servidor, directory=str(RAIZ)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as perfil:
        orden = [chrome, "--headless=new", "--disable-gpu", "--no-first-run", "--window-size=1200,1000", f"--user-data-dir={perfil}",
                 "--disable-background-timer-throttling", "--disable-renderer-backgrounding"]
        if os.environ.get("CI"):
            orden.append("--no-sandbox")   # la máquina de GitHub no deja crear el aislamiento de Chrome
        p = subprocess.Popen(orden + [f"http://127.0.0.1:{srv.server_port}/pruebas/?avisa"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        ok = llegada.wait(ESPERA)
        p.terminate()
        try:
            p.wait(10)
        except subprocess.TimeoutExpired:
            p.kill()
    texto = resultado[0] if ok else f"Sin respuesta en {ESPERA} segundos"
    print(texto)
    bien = ok and "TODO-BIEN" in texto
    if not bien and os.environ.get("CI"):
        lineas = texto.splitlines()
        for i, l in enumerate(lineas):
            if l.startswith("FALLA") or not ok:
                print(f"::error::{l} {lineas[i + 1].strip() if i + 1 < len(lineas) else ''}")
    return 0 if bien else 1


if __name__ == "__main__":
    sys.exit(main())
