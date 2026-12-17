

# TIENDAMANAGER

## Sistema de gestion de inventario y ventas para Tiendita Vicky

### INFORMACION ACADEMICA

- Estudiante: Carlos Vicente Vargas Arcaya
- Materia: Desarrollo Web Backend - INF-133
- Docente: Lic. JHONNY ROBERTO FELIPEZ ANDRADE
- Proyecto: TiendaManager
- Negocio: Tiendita Vicky

### DESCRIPCION

TiendaManager es una aplicacion web desarrollada para gestionar el inventario y las ventas de Tiendita Vicky.

Permite administrar productos, categorias, proveedores, usuarios, movimientos de stock y ventas. Tambien permite generar reportes y consultar estadisticas del negocio.

### TECNOLOGIAS

- Frontend: React, TypeScript y Vite
- Backend: NestJS y TypeORM
- Base de datos: PostgreSQL
- Autenticacion: JWT
- Documentacion API: Swagger
- Contenedores: Docker y Docker Compose
- Orquestacion: Kubernetes y Minikube
- Despliegue: Render y Neon

### FUNCIONALIDADES

- Inicio de sesion y control de roles.
- Administracion de productos, categorias y proveedores.
- Gestion de usuarios.
- Control de entradas y salidas de inventario.
- Registro de ventas y actualizacion automatica del stock.
- Generacion de reportes PDF.
- Panel de estadisticas.
- Proteccion de acceso mediante CAPTCHA.
- Registro de accesos al sistema.
- Interfaz adaptable a dispositivos moviles.

### ENLACES DEL PROYECTO

Aplicacion web:
https://inventario-frontend-rqwj.onrender.com/

Documentacion API Swagger:
https://inventario-tienda-n426.onrender.com/api/docs

Repositorio GitHub:
https://github.com/VCarlosVA/inventario-tienda

### EJECUCION LOCAL

Para iniciar el proyecto con Docker:

```powershell
docker compose -f docker-compose.full.yml up -d --build
```

Acceso local:
http://localhost:8080

### AUTOR

Carlos Vicente Vargas Arcaya

Desarrollo Web Backend - INF-133

Proyecto academico TiendaManager
