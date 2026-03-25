# Instrucciones de Pruebas de Rendimiento

## Frontend — 60 FPS

**Herramienta**: Chrome DevTools (Performance tab)

**Pasos**:
1. Abrir el juego en Chrome
2. Abrir DevTools → Performance → Record
3. Jugar durante 30 segundos con acción intensa (múltiples bombas, explosiones)
4. Detener grabación
5. Verificar que el frame rate se mantiene >= 60 FPS

**Criterio de éxito**: Sin caídas sostenidas por debajo de 55 FPS

---

## Backend — Latencia de API

**Herramienta**: `curl` o Artillery (opcional)

```bash
# Prueba básica de latencia
time curl -X POST https://{api-url}/scores \
  -H "Content-Type: application/json" \
  -d '{"alias":"PerfTest","points":100,"level":1}'
# Esperado: < 500ms (incluyendo cold start)

time curl https://{api-url}/scores/ranking
# Esperado: < 300ms (warm)
```

**Nota**: El cold start de Lambda puede tomar 1-2 segundos en la primera invocación. Las invocaciones subsiguientes deben cumplir los tiempos objetivo.
