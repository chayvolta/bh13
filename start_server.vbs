Set WshShell = CreateObject("WScript.Shell")
WshShell.Run "npx vite preview --port 3002 --host 0.0.0.0", 0, False
