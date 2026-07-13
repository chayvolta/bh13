@echo off
netsh advfirewall firewall add rule name="Vite Dev 5173-5174" dir=in action=allow protocol=TCP localport=5173,5174
echo Puerto abierto. Presiona cualquier tecla para salir.
pause >nul
