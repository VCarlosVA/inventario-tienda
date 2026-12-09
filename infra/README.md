# Infraestructura Docker y Kubernetes — CV-INFORMATICA

Esta configuración conserva la aplicación React + NestJS + PostgreSQL. No cambia módulos ni entidades del negocio.

## 1. Requisitos

- Docker Desktop con Docker Compose v2.
- Para Kubernetes local: Minikube y kubectl.
- Un respaldo válido de la base de datos actual, o una migración inicial completa del esquema.

## 2. Antes de iniciar: proteger la base de datos

**No se debe iniciar el backend contra una base vacía con `DB_SYNCHRONIZE=false` esperando que TypeORM cree todas las tablas.** El repositorio solo contiene migraciones incrementales para imágenes y ventas; no contiene una migración inicial completa de todas las entidades.

1. Haz un respaldo de PostgreSQL actual.
2. Conserva ese respaldo fuera del repositorio y no lo subas a GitHub.
3. Restaura el respaldo en la instancia PostgreSQL de Docker/Kubernetes, o prepara y revisa una migración inicial completa.
4. Ejecuta las migraciones incrementales que correspondan solo después de comprobar qué versión del esquema tiene la base restaurada.

No uses `docker compose down -v`: elimina el volumen de PostgreSQL y sus datos.

## 3. Docker Compose (ejecución local)

Desde la raíz del repositorio, en PowerShell:

```powershell
Copy-Item .env.example .env
```

Edita `.env` y cambia obligatoriamente `POSTGRES_PASSWORD` y `JWT_SECRET` por valores propios, largos y aleatorios. Completa Cloudinary y correo si vas a probar esas funciones.

Construye las imágenes:

```powershell
docker compose build
```

Inicia PostgreSQL primero:

```powershell
docker compose up -d db
docker compose ps
```

Restaura el respaldo de la base de datos en el contenedor `db` antes de arrancar el backend. Cuando el esquema esté listo:

```powershell
docker compose up -d
docker compose ps
docker compose logs -f backend
```

Abre:

- Aplicación: http://localhost:8080
- Swagger: http://localhost:8080/api/docs

El frontend usa `/api` como URL de API. Nginx reenvía esas solicitudes al servicio `backend` y elimina el prefijo `/api` para mantener intactas las rutas existentes de NestJS.

Comandos útiles:

```powershell
docker compose logs -f
 docker compose restart backend
 docker compose down
```

`docker compose down` conserva el volumen `pgdata`. No agregues `-v` salvo que quieras borrar deliberadamente la base de datos.

### Variables

- `POSTGRES_*`: inicialización del contenedor PostgreSQL.
- `JWT_SECRET`: obligatorio para NestJS.
- `CLOUDINARY_*`: necesarias para las operaciones de imágenes.
- `MAIL_*`: necesarias para recuperación de contraseña por correo.
- `DB_SYNCHRONIZE`: en producción debe permanecer `false`. El Compose incluido lo fija en `false`.

## 4. Kubernetes local con Minikube

Primero inicia Minikube y construye las imágenes dentro de su runtime:

```powershell
minikube start
minikube image build -t inventario-backend:1.0.0 -f backend/Dockerfile backend
minikube image build -t inventario-frontend:1.0.0 -f frontend/Dockerfile frontend
```

Crea el namespace y la configuración:

```powershell
kubectl apply -f infra/k8s/00-namespace.yaml
kubectl apply -f infra/k8s/01-configmap.yaml
```

Crea los secretos desde tu terminal. Sustituye los valores entre comillas; no guardes este comando en un archivo versionado:

```powershell
kubectl create secret generic inventario-secrets -n inventario `
  --from-literal=DB_USER='inventario_user' `
  --from-literal=DB_PASSWORD='CAMBIA_ESTA_CLAVE' `
  --from-literal=JWT_SECRET='CAMBIA_POR_UN_SECRETO_ALEATORIO_LARGO' `
  --from-literal=CLOUDINARY_CLOUD_NAME='' `
  --from-literal=CLOUDINARY_API_KEY='' `
  --from-literal=CLOUDINARY_API_SECRET='' `
  --from-literal=MAIL_HOST='' `
  --from-literal=MAIL_USER='' `
  --from-literal=MAIL_PASSWORD='' `
  --from-literal=MAIL_FROM=''
```

Si el Secret ya existe, actualízalo con `kubectl create secret generic ... --dry-run=client -o yaml | kubectl apply -f -` usando los mismos argumentos; no lo elimines a ciegas.

Aplica los recursos:

```powershell
kubectl apply -f infra/k8s/02-postgres.yaml
kubectl get pods -n inventario -w
```

Cuando PostgreSQL esté `Ready`, restaura el respaldo o prepara el esquema completo. **No continúes con backend/frontend hasta que la base de datos tenga el esquema compatible.** Luego:

```powershell
kubectl apply -f infra/k8s/03-backend.yaml
kubectl apply -f infra/k8s/04-frontend.yaml
kubectl get pods,svc -n inventario
```

Abre la aplicación:

```powershell
minikube service frontend -n inventario
```

El Service expone NodePort `30080`. Para un servidor remoto, cambia `FRONTEND_URL` en `01-configmap.yaml` al origen público real (incluyendo HTTPS) y configura Ingress/TLS antes de exponerlo a Internet.

## 5. Imágenes y despliegue en un clúster remoto

Las imágenes locales `inventario-backend:1.0.0` y `inventario-frontend:1.0.0` son para Minikube. Para otro clúster:

1. Etiqueta ambas imágenes con el nombre de tu registro.
2. Súbelas al registro.
3. Cambia `image` en los Deployments de `03-backend.yaml` y `04-frontend.yaml`.
4. Configura `imagePullSecrets` si el registro es privado.
5. Configura un Ingress con HTTPS y actualiza `FRONTEND_URL`.
6. Usa almacenamiento persistente administrado y una política de respaldos/restauración para PostgreSQL.

No expongas PostgreSQL públicamente. El Service `postgres` es interno (`ClusterIP`). El backend también es interno; el navegador accede a la API a través de Nginx en el frontend.

## 6. Verificación y diagnóstico

```powershell
kubectl get all -n inventario
kubectl logs deployment/backend -n inventario
kubectl logs deployment/frontend -n inventario
kubectl describe pod -n inventario
```

Los probes usan `/api/docs` en NestJS y `/` en Nginx. Un pod backend no estará `Ready` hasta que Swagger responda.

## 7. Límites antes de producción

- La base de datos necesita una estrategia completa de migraciones: hoy solo hay dos scripts incrementales, no un baseline inicial.
- El Secret de Kubernetes es un objeto de configuración sensible, pero el manifiesto Secret no se versiona. En un clúster real habilita cifrado de Secrets en reposo y control de acceso RBAC; considera un gestor externo de secretos.
- El manifiesto usa una réplica de PostgreSQL y un PVC de 5 GiB como base de laboratorio, no como alta disponibilidad.
- No hay Ingress incluido porque depende del dominio, controlador y TLS que se elijan.
- Antes de producción: respaldo probado, migraciones revisadas, dominio/HTTPS, monitoreo, límites de recursos y política de recuperación.
