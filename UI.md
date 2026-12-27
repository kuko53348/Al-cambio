# UI — concepto de la app (referencia visual)

Concepto tomado de la imagen de referencia *1738296018992.jpg*: una app
financiera oscura, limpia y compacta, de tarjetas grandes con bordes
redondeados y acciones rápidas. No es una app nueva: es la dirección visual
que Al cambio sigue para sus pantallas.

## Qué muestra la referencia

**Pantalla principal**
- Saludo y perfil arriba, con la campana de avisos y su badge.
- Una tarjeta destacada de balance (fondo en degradado azul-violeta, número
  grande, etiqueta pequeña encima).
- Fila de acciones rápidas con icono circular y etiqueta debajo: añadir,
  retirar, recargar, intercambiar.
- Chips de categorías para filtrar (cripto, fiat, tarjeta, ahorros).
- Lista de activos en dos columnas: icono circular de marca, símbolo, cantidad
  y variación porcentual en verde.
- "Actividad reciente" como filas compactas: icono a la izquierda, título,
  fecha y monto con signo.
- Barra de navegación inferior en píldora oscura, con el destino activo
  destacado en azul y el resto en blanco apagado.

**Pantalla de intercambio (Exchange)**
- Cabecera con botón de volver centrado y título.
- Tarjeta "Send": selector de moneda con icono, monto grande, saldo
  disponible y botón pequeño de acción a la derecha.
- Botón circular de intercambio (flecha doble) entre las dos tarjetas.
- Tarjeta "Receive": misma estructura, monto calculado y saldo resultante.
- Botón principal a ancho completo en azul.
- Pie con tres líneas de detalle: tasa (1 ETH = … USD), comisión y total.

## Cómo se traduce a Al cambio

Al cambio es un conversor de divisas y contador de efectivo (BCC Cuba,
referencia internacional y toque manual), no una billetera. El concepto se
adapta así:

- **Tema oscuro primero**, con superficies de tarjeta y un único color de
  marca. Los textos sobre la foto de fondo usan siempre tinta clara
  (`colors.landingOnDark` / `colors.landingOnDarkSoft`) en ambos temas; las
  tarjetas usan los tokens del tema (`surface`, `text`, `border`).
- **Resultado como tarjeta hero**: monto grande (32), etiqueta pequeña y la
  tasa debajo, igual que el balance de la referencia.
- **Tarjetas de formulario** con radio 20, padding 18 y separación 12:
  monto, monedas, tasa manual editable y acción de intercambiar compacta
  (botón pequeño con icono `swap_vert` alineado a la derecha, en vez de un
  botón de ancho completo).
- **Tasa manual visible**: un campo en la misma tarjeta muestra/edita la tasa
  usada; vacío significa tasa automática (BCC o internacional).
- **Contador compacto**: cada denominación es una fila de una sola línea
  (`1 USD` + campo pequeño), con la misma densidad que "Actividad reciente"
  de la referencia.
- **Navegación inferior** en píldora con el destino activo destacado, como la
  barra de la referencia.

## Tokens relevantes

- Marca: `colors.primary` / `colors.onPrimary`.
- Superficies: `colors.background`, `colors.surface`, `colors.border`.
- Tinta sobre foto: `colors.landingOnDark`, `colors.landingOnDarkSoft`.
- Escala: padding 8/12/16/18, radios 12/16/20, tipos 12/14/18/24/32.
