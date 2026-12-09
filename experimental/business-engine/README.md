# Cafe-Track Business Engine — experimento de perfiles (nube)

> **Estado: prototipo, no apto para producción.** Rama independiente basada en `main` de GitHub del 25 de noviembre de 2026. Esa base NO incluye necesariamente el frontend Premium desplegado ni las correcciones y el motor fiscal presentes en la PC local.

## Alcance implementado

- Registro puro y sin dependencias de seis perfiles: cafetería/restaurante, ferretería, boutique, salón de belleza, minimarket y comercio general.
- Catálogo declarativo de capacidades sugeridas por rubro.
- Construcción de una **selección en borrador** vinculada a `tenantId` sin habilitar automáticamente capacidades.
- Vista previa de navegación con cada módulo marcado expresamente `proposal_only`.
- Intersección con una lista de capacidades aprobadas por servidor; **no sustituye** autorización real del backend.

```bash
node --test experimental/business-engine/profileEngine.test.cjs
```

## Arquitectura objetivo (NO implementada)

1. **Núcleo común:** autenticación y roles, venta/caja, cliente, pagos autorizados, impuestos y auditoría, estado offline e idempotencia. Reutilizar servicios existentes después de sincronizar la rama.
2. **Contexto de empresa:** `tenantId`, perfil, versión de esquema y capacidades efectivamente habilitadas. El perfil describe sugerencias, no otorga permisos.
3. **Catálogo compartido:** entidades `Product`, `Service`, `Variant`, `StockLocation`, `Unit`, `Conversion`; reglas por perfil a nivel de esquema/API y base de datos, siempre por tenant.
4. **Ferretería:** venta por unidad/metro/pie/libra/caja, unidades y conversiones exactas, cotizaciones, precio mayorista, proveedores, órdenes de compra; no descontar existencias ni aceptar conversiones flotantes no auditadas.
5. **Boutique:** un SKU por combinación de talla/color, inventario por variante, cambios/devoluciones con rastro.
6. **Salón:** servicios, disponibilidad, citas y personal; reglas de comisiones e insumos como módulos separados.
7. **Pruebas futuras:** aislamiento interempresa, autorización negativa, catálogo offline legítimo, cambios de tenant, control de existencias, impuestos e idempotencia; sin fixtures falsos en producción.

## Riesgos y bloqueo de integración

El código de GitHub inspeccionado contiene lógica heredada de `admin/admin` offline en `cafetrack-mobile/src/store/authSlice.ts` y productos ficticios iniciales en `recipesSlice.ts`; en el trabajo más reciente del usuario esos defectos fueron corregidos localmente. **No basar la integración ni el despliegue en el código de esta rama**.

- No se ha conectado este prototipo a API, MongoDB, Redux, navegación ni facturación.
- No se han ejecutado compilaciones o pruebas completas del monorepo.
- Falta obtener la versión local nueva y reconciliar diferencias de manera controlada, sin tocar las 3.893 eliminaciones preparadas en Git.
- No activar capacidades, migrar datos o publicar antes de una revisión de seguridad y compatibilidad.

## Próxima integración recomendada

Cuando la PC esté disponible, extraer exclusivamente la carpeta `experimental/business-engine` (o cherry-pick selectivo), comparar contra la implementación actual y migrar el registro a un módulo tipado. Añadir endpoints de solo lectura y autorización de perfiles antes de UI. La actualización del cron y la base comercial tienen prioridad operativa y **son independientes** de este experimento.
