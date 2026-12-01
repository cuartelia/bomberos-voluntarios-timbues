# Alertas meteorológicas

Consulta diferida desde el navegador a la API provincial, sin cookies ni geolocalización. Filtra San Lorenzo, muestra alertas vigentes o futuras, descarta vencidas, y recuerda cada cierre 12 horas. No se interpreta un fallo de API como ausencia de riesgo. No se incluye caché de alertas antiguas.

## Verificación CORS antes de habilitar como fuente confiable

```sh
curl -i -H 'Origin: https://cuartelia.github.io' 'https://www.santafe.gob.ar/ms/elnino/wp-json/elnino/v1/alertas'
```

Debe devolver Access-Control-Allow-Origin con el origen o *. Si no, la consulta directa no funcionará desde Pages: solicitar habilitación a la Provincia o diseñar un intermediario propio autorizado. No usar proxies CORS públicos ni mode:no-cors. Confirmar en DevTools Network y probar modal, cierre, Escape, expiración y móvil. No hay monitoreo continuo ni notificación push: se consulta al cargar cada página.
