
# TiendaManager
### Sistema de gestiÃ³n de inventario y ventas para Tiendita Vicky

## InformaciÃ³n acadÃ©mica

| Campo | InformaciÃ³n |
|---|---|
| Estudiante | Carlos Vicente Vargas Arcaya |
| Materia | Desarrollo Web Backend - INF-133 |
| Docente | Lic. JHONNY ROBERTO FELIPEZ ANDRADE |
| Proyecto | TiendaManager |
| Negocio | Tiendita Vicky |
| GestiÃ³n | 2026 |

---

## DescripciÃ³n del proyecto

TiendaManager es una aplicaciÃ³n web desarrollada para gestionar las operaciones de inventario y ventas de una tienda de barrio.

El sistema permite administrar productos, categorÃ­as, proveedores y usuarios, controlar los movimientos de inventario, registrar ventas y generar reportes para facilitar la administraciÃ³n del negocio.

Su desarrollo utiliza una arquitectura cliente-servidor, con un frontend independiente y un backend encargado de la lÃ³gica de negocio, autenticaciÃ³n y acceso a la base de datos.

## Objetivo

Desarrollar un sistema web que permita mejorar el control de inventario y las operaciones comerciales de Tiendita Vicky, facilitando el registro de productos, el seguimiento del stock y la administraciÃ³n de las ventas.

## Funcionalidades principales

- AutenticaciÃ³n de usuarios con JWT y control de roles.
- AdministraciÃ³n de usuarios.
- GestiÃ³n de productos con eliminaciÃ³n lÃ³gica.
- GestiÃ³n de categorÃ­as y proveedores.
- Control de entradas y salidas de inventario.
- Registro y administraciÃ³n de ventas.
- Control automÃ¡tico del stock.
- GeneraciÃ³n de reportes en PDF.
- Panel de estadÃ­sticas y grÃ¡ficos.
- CAPTCHA y protecciÃ³n ante intentos fallidos de inicio de sesiÃ³n.
- RecuperaciÃ³n de contraseÃ±as.
- Registro de accesos al sistema.
- Interfaz adaptable a dispositivos mÃ³viles.

## TecnologÃ­as utilizadas

| TecnologÃ­a | Uso |
|---|---|
| React | Desarrollo del frontend |
| TypeScript | Tipado del cÃ³digo |
| Vite | Herramienta de desarrollo frontend |
| NestJS | Desarrollo del backend |
| TypeORM | ComunicaciÃ³n con la base de datos |
| PostgreSQL | Sistema de gestiÃ³n de base de datos |
| JWT | AutenticaciÃ³n y gestiÃ³n de sesiones |
| Swagger | DocumentaciÃ³n de la API |
| Docker | ContenedorizaciÃ³n de los servicios |
| Docker Compose | EjecuciÃ³n de los servicios |
| Kubernetes | OrquestaciÃ³n de contenedores |
| Minikube | Entorno local de Kubernetes |
| Render | PublicaciÃ³n de la aplicaciÃ³n |
| Neon | Base de datos PostgreSQL en la nube |

## Arquitectura general

El proyecto estÃ¡ organizado en tres componentes principales:

1. **Frontend:** aplicaciÃ³n desarrollada con React y TypeScript. Se encarga de la interfaz y de la interacciÃ³n con los usuarios.
2. **Backend:** API desarrollada con NestJS. Gestiona las operaciones, validaciones, autenticaciÃ³n y reglas del negocio.
3. **Base de datos:** PostgreSQL, utilizada para almacenar la informaciÃ³n del sistema.

La comunicaciÃ³n entre el frontend y el backend se realiza mediante solicitudes HTTP a travÃ©s de una API REST.

## Enlaces del proyecto

- **AplicaciÃ³n web publicada:** https://inventario-frontend-rqwj.onrender.com/
- **DocumentaciÃ³n de la API (Swagger):** https://inventario-tienda-n426.onrender.com/api/docs
- **Repositorio oficial de GitHub:** https://github.com/VCarlosVA/inventario-tienda

## EjecuciÃ³n local con Docker

Para construir e iniciar los servicios del proyecto, ejecutar desde la carpeta principal:

```powershell
docker compose -f docker-compose.full.yml up -d --build
```

Para comprobar el estado de los contenedores:

```powershell
docker compose -f docker-compose.full.yml ps
```

Para acceder a la aplicaciÃ³n local:

http://localhost:8080

Para detener los servicios:

```powershell
docker compose -f docker-compose.full.yml down
```

## Despliegue

El proyecto cuenta con despliegue en la nube mediante Render para la aplicaciÃ³n y Neon para la base de datos PostgreSQL.

TambiÃ©n dispone de una configuraciÃ³n de contenedores mediante Docker Compose y una implementaciÃ³n de Kubernetes para su ejecuciÃ³n en un entorno local con Minikube.

## Autor

**Carlos Vicente Vargas Arcaya**

Desarrollo Web Backend - INF-133

Proyecto acadÃ©mico: TiendaManager

