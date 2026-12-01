# Evidencias del proyecto

Una carpeta por fase. Cada evidencia debe incluir el **comando ejecutado**, su
**salida** y una línea de **interpretación**. Las capturas de pantalla complementan,
pero no sustituyen la salida de terminal durante la demostración.

## Estructura

```
evidencias/
├── fase-1-instalacion/      # hostnamectl, ip addr, timedatectl, reboot
├── fase-2-usuarios/         # id, ls -l, rechazos de sudo
├── fase-3-servicios/        # systemctl status, journalctl, ss -tuln
├── fase-4-red/              # ufw status, accesos desde otros dispositivos
├── fase-5-plataforma/       # partida completa, capturas de la app
├── fase-6-seguridad/        # certificado TLS, headers, permisos de archivos
├── fase-7-recursos/         # ps, top, free, df durante la partida
└── fase-8-fallos/           # stop/start, reboot, restauracion de respaldo
```

## Cómo capturar

Guardar salida de comandos en archivo con fecha:

```bash
mkdir -p docs/evidencias/fase-7-recursos
{ echo "### $(date)"; free -h; df -h; ss -tn state established '( sport = :443 )' | wc -l; } \
  | tee docs/evidencias/fase-7-recursos/metricas-$(date +%F_%H%M).txt
```

Para el monitoreo durante una partida, usar el script `deploy/evidence.sh`.

## Regla

Las evidencias se capturan el mismo día en que se realiza cada configuración.
Reconstruirlas al final no es posible: los registros de `journalctl` y los
historiales de servicio reflejan cuándo ocurrieron realmente los hechos.
