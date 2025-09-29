# 🏢 Sistema de Gestión de Condominios - Frontend

Una aplicación web moderna para la gestión integral de condominios, desarrollada con React, TypeScript y Material-UI.

## 🚀 Características Principales

### 💰 Sistema Financiero
- **Consulta de cuotas** pendientes y historial de pagos
- **Procesamiento de pagos en línea** con múltiples métodos
- **Confirmación de pagos** por administradores y tesorería
- **Generación de facturas** masiva e individual
- **Configuración de precios** y conceptos de pago
- **Dashboard financiero** con reportes en tiempo real

### 👥 Gestión de Usuarios
- **Autenticación JWT** con renovación automática de tokens
- **Roles multi-nivel**: Administrador, Tesorería, Seguridad, Mantenimiento, Residente
- **Perfil de usuario** editable con información completa
- **Gestión de permisos** granular por funcionalidad

### 🏠 Gestión de Residencias
- **Registro de residentes** con información detallada
- **Gestión de residencias** y unidades habitacionales
- **Vehículos y mascotas** asociados a residentes
- **Bitácora de actividades** completa

### 🔐 Seguridad y Mantenimiento
- **Dashboard de seguridad** para control de acceso
- **Dashboard de mantenimiento** para gestión de tareas
- **Sistema de visitantes** y control de ingreso
- **Registro de actividades** en tiempo real

## 🛠️ Tecnologías Utilizadas

- **React 19** - Framework de UI
- **TypeScript** - Tipado estático
- **Vite** - Build tool y dev server
- **Material-UI (MUI)** - Componentes de UI
- **React Router** - Enrutamiento
- **Redux Toolkit** - Gestión de estado
- **React Hook Form + Yup** - Formularios y validación
- **Axios** - Cliente HTTP
- **Tailwind CSS** - Estilos utilitarios
- **Date-fns** - Manipulación de fechas

## 📁 Estructura del Proyecto

```
src/
├── components/           # Componentes reutilizables
│   ├── Layout.tsx       # Layout principal con navegación
│   ├── PrivateRoute.tsx # Protección de rutas
│   └── common/          # Componentes comunes
├── pages/               # Páginas de la aplicación
│   ├── finance/         # Módulo financiero
│   │   ├── ConsultarCuotas.tsx
│   │   ├── RealizarPago.tsx
│   │   ├── HistorialPagos.tsx
│   │   └── ConfigurarPrecios.tsx
│   ├── AdminDashboard.tsx
│   ├── Login.tsx
│   └── ...
├── services/            # Servicios y APIs
│   ├── api.ts          # Configuración de Axios
│   ├── auth.ts         # Servicios de autenticación
│   └── finance.ts      # Servicios financieros
├── store/              # Redux store
│   ├── index.ts        # Configuración del store
│   ├── authSlice.ts    # Estado de autenticación
│   └── financeSlice.ts # Estado financiero
├── types/              # Definiciones de tipos TypeScript
│   ├── auth.ts
│   ├── finance.ts
│   └── api.ts
├── hooks/              # Custom hooks
│   ├── useAuth.tsx     # Hook de autenticación
│   └── useApi.ts       # Hook para llamadas API
├── utils/              # Utilidades
│   ├── constants.ts    # Constantes de la aplicación
│   └── helpers.ts      # Funciones auxiliares
└── config/             # Configuración
    └── environment.ts  # Variables de entorno
```

## 🚦 Instalación y Configuración

### Prerrequisitos
- Node.js 18+ 
- npm o yarn
- Backend del sistema ejecutándose en `http://localhost:8000`

### Instalación

1. **Clonar el repositorio**
   ```bash
   git clone <repository-url>
   cd GC-Frontend
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   # o
   yarn install
   ```

3. **Configurar variables de entorno**
   ```bash
   cp .env.example .env.local
   ```
   
   Editar `.env.local`:
   ```env
   VITE_API_BASE_URL=http://localhost:8000/api
   VITE_APP_NAME=Sistema de Gestión de Condominios
   ```

4. **Ejecutar en desarrollo**
   ```bash
   npm run dev
   # o
   yarn dev
   ```

5. **Abrir en el navegador**
   ```
   http://localhost:5173
   ```

## 🔑 Usuarios de Prueba

El sistema incluye usuarios de prueba con diferentes roles:

| Usuario | Contraseña | Rol | Permisos |
|---------|------------|-----|----------|
| `admin` | `admin123` | Administrador | Acceso completo al sistema |
| `tesoreria` | `test123` | Tesorería | Gestión financiera y confirmación de pagos |
| `seguridad` | `test123` | Seguridad | Control de acceso y visitantes |
| `mantenimiento` | `test123` | Mantenimiento | Gestión de tareas y reparaciones |
| `residente1` | `test123` | Residente | Consulta de cuotas y pagos |

## 📱 Funcionalidades por Rol

### 👑 Administrador
- Acceso completo a todos los módulos
- Gestión de usuarios y roles
- Configuración del sistema
- Reportes y analytics
- Confirmación de pagos

### 💰 Tesorería
- Gestión financiera completa
- Generación de facturas masivas
- Confirmación y seguimiento de pagos
- Reportes financieros
- Configuración de precios

### 🛡️ Seguridad
- Control de acceso
- Registro de visitantes
- Monitoreo de actividades
- Reportes de seguridad

### 🔧 Mantenimiento
- Gestión de tareas
- Programación de mantenimientos
- Seguimiento de reparaciones
- Inventario de materiales

### 🏠 Residente
- Consulta de cuotas pendientes
- Realización de pagos en línea
- Historial de pagos
- Actualización de perfil
- Registro de vehículos y mascotas

## 🔄 Scripts Disponibles

- `npm run dev` - Ejecutar en modo desarrollo
- `npm run build` - Crear build de producción
- `npm run preview` - Previsualizar build de producción
- `npm run lint` - Ejecutar linter (si está configurado)
- `npm run type-check` - Verificar tipos de TypeScript

## 🌐 API Integration

El frontend se conecta con el backend Django a través de una API REST:

- **Base URL**: `http://localhost:8000/api/`
- **Autenticación**: JWT tokens con refresh automático
- **Formato**: JSON
- **Versionado**: v1

### Endpoints Principales
- `POST /auth/token/` - Obtener token de acceso
- `POST /auth/token/refresh/` - Renovar token
- `GET /accounts/profile/` - Perfil del usuario
- `GET /finance/facturas/` - Listar facturas
- `POST /finance/pagos/pago_en_linea/` - Procesar pago
- `PATCH /finance/pagos/{id}/confirmar/` - Confirmar pago

## 🎨 Tema y Diseño

- **Paleta de colores**: Material Design con colores personalizados
- **Tipografía**: Inter y Poppins
- **Iconografía**: Material Icons y React Icons
- **Responsive**: Diseño adaptable para móviles y desktop
- **Dark mode**: Soporte para tema oscuro (en desarrollo)

## 🧪 Testing

```bash
# Ejecutar tests unitarios
npm run test

# Ejecutar tests con coverage
npm run test:coverage

# Ejecutar tests e2e
npm run test:e2e
```

## 🚀 Deployment

### Build de Producción
```bash
npm run build
```

### Variables de Entorno para Producción
```env
VITE_API_BASE_URL=https://your-api-domain.com/api
VITE_APP_NAME=Sistema de Gestión de Condominios
VITE_NODE_ENV=production
```

## 🤝 Contribuir

1. Fork el proyecto
2. Crear rama para feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit cambios (`git commit -m 'Agregar nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Abrir Pull Request

## 📝 Licencia

Este proyecto está bajo la licencia MIT. Ver `LICENSE` para más detalles.

## 🔧 Configuración de Desarrollo

### VS Code Extensions Recomendadas
- ES7+ React/Redux/React-Native snippets
- TypeScript Importer
- Prettier - Code formatter
- ESLint
- Auto Rename Tag
- Bracket Pair Colorizer

### Settings.json para VS Code
```json
{
  "typescript.preferences.importModuleSpecifier": "relative",
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode"
}
```

## 📞 Soporte

Para soporte técnico o reportar bugs:
- Crear issue en GitHub
- Email: soporte@gestion-condominios.com
- Documentación: [Wiki del proyecto]

---

**Desarrollado con ❤️ para una mejor gestión de condominios**