// =========================================================================
// CONFIGURACIÓN GENERAL Y CATÁLOGO - AURENA MINIMARKET DE BARRIO
// =========================================================================
// Edita precios, ofertas, disponibilidad, coordenadas del mapa, logo y WhatsApp
// sin tocar index.html, style.css o script.js.
//
// En "logo" puedes poner una ruta dentro de imagenes/ (ej: "imagenes/logo.jfif",
// "imagenes/logo.png", "imagenes/logo.webp", "imagenes/logo.jpg" o "imagenes/logo")
// y el sistema probará automáticamente las extensiones compatibles. Si no existe el
// archivo, se mostrará automáticamente el emblema "A".

const TIENDA_CONFIG = {
  nombre: "AURENA",
  logo: "imagenes/logo.jfif", // Logo en imagenes/logo.jfif (con respaldo automático a otras extensiones)
  eslogan: "Frescura diaria, pasillos ordenados y despacho rápido a tu puerta o retiro en tienda.",
  whatsapp: "51992662987", // Código país + número (sin + ni espacios)
  moneda: "$",
  horarioApertura: 8,  // 08:00
  horarioCierre: 22,   // 22:00
  direccion: "Jr. Venezuela 220, Cajamarca, Perú",
  coordenadas: [-7.149145, -78.525138], // [latitud, longitud] Cajamarca, Perú
  zoomMapa: 16,
  costoDelivery: 1500,
  envioGratisDesde: 25000
};

// Categorías de pasillo
const CATEGORIAS_AURENA = [
  { id: "todos", nombre: "Todo el catálogo", icono: "🛒" },
  { id: "frutas", nombre: "Frutas y Verduras", icono: "🥬" },
  { id: "panaderia", nombre: "Panadería y Pastelería", icono: "🥖" },
  { id: "lacteos", nombre: "Lácteos y Huevos", icono: "🥛" },
  { id: "abarrotes", nombre: "Abarrotes y Despensa", icono: "🌾" },
  { id: "bebidas", nombre: "Bebidas y Jugos", icono: "🧃" }
];

// Lista de productos (alineada con los archivos de imagenes/)
const PRODUCTOS_AURENA = [
  {
    id: 1,
    nombre: "Manzanas Rojas Frescas",
    marca: "Huertos del Valle",
    categoria: "frutas",
    precio: 1890,
    precioAnterior: 2290,
    unidad: "1 kg",
    imagen: "imagenes/manzanas.jfif",
    destacado: true,
    disponible: true
  },
  {
    id: 2,
    nombre: "Plátanos Cavendish Seleccionados",
    marca: "Feria Fresca",
    categoria: "frutas",
    precio: 1490,
    precioAnterior: null,
    unidad: "1 kg",
    imagen: "imagenes/platanos.jfif",
    destacado: false,
    disponible: true
  },
  {
    id: 3,
    nombre: "Pan Marraqueta Crujiente",
    marca: "Horno Aurena",
    categoria: "panaderia",
    precio: 2100,
    precioAnterior: 2450,
    unidad: "1 kg",
    imagen: "imagenes/pan.jfif",
    destacado: true,
    disponible: true
  },
  {
    id: 4,
    nombre: "Leche Entera Natural",
    marca: "Praderas del Sur",
    categoria: "lacteos",
    precio: 1150,
    precioAnterior: 1350,
    unidad: "1 L",
    imagen: "imagenes/leche.webp",
    destacado: true,
    disponible: true
  },
  {
    id: 5,
    nombre: "Huevos de Campo Frescos",
    marca: "Granja Santa Clara",
    categoria: "lacteos",
    precio: 3490,
    precioAnterior: null,
    unidad: "Bandeja 12 un.",
    imagen: "imagenes/huevos.jfif",
    destacado: false,
    disponible: true
  },
  {
    id: 6,
    nombre: "Arroz Grado 1 Grano Largo",
    marca: "Molino Central",
    categoria: "abarrotes",
    precio: 1390,
    precioAnterior: 1650,
    unidad: "1 kg",
    imagen: "imagenes/arroz.jfif",
    destacado: false,
    disponible: true
  },
  {
    id: 7,
    nombre: "Aceite Vegetal Maravilla",
    marca: "Sabores de Casa",
    categoria: "abarrotes",
    precio: 2490,
    precioAnterior: null,
    unidad: "900 ml",
    imagen: "imagenes/aceite.webp",
    destacado: true,
    disponible: true
  },
  {
    id: 8,
    nombre: "Jugo Natural de Naranja",
    marca: "Cítricos Frescos",
    categoria: "bebidas",
    precio: 1990,
    precioAnterior: 2300,
    unidad: "1.5 L",
    imagen: "imagenes/jugo.webp",
    destacado: false,
    disponible: true
  }
];
