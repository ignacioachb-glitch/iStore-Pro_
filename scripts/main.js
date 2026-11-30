// iStore Pro - consumo de la API REST


// 1. Menú adaptable.
const menuButton = document.querySelector(".header__menu-toggle");
const navigation = document.querySelector(".header__nav");


if (menuButton && navigation) {
 menuButton.addEventListener("click", () => {
   const abierto = navigation.classList.toggle("header__nav--open");
   menuButton.setAttribute("aria-expanded", String(abierto));
 });
}


// 2. Elementos del catálogo.
const productsContainer = document.getElementById("products-container");
const catalogStatus = document.getElementById("catalog-status");
const searchInput = document.getElementById("catalog-search");
const categoryFilter = document.getElementById("category-filter");


// El servidor Node expone la API en esta misma dirección.
const API_URL = "/api/productos";


function obtenerCategoria() {
 // En la página de inicio se puede elegir una categoría.
 if (categoryFilter) return categoryFilter.value;


 // En las páginas internas la categoría viene del HTML.
 return productsContainer?.dataset.category || "Todos";
}


// 3. Consulta la API y solicita los productos.
async function cargarProductos() {
 if (!productsContainer) return;


 const categoria = obtenerCategoria();
 const busqueda = searchInput ? searchInput.value.trim() : "";


 const parametros = new URLSearchParams();
 if (categoria && categoria !== "Todos") {
   parametros.set("categoria", categoria);
 }
 if (busqueda) {
   parametros.set("q", busqueda);
 }


 const endpoint = parametros.toString()
   ? `${API_URL}?${parametros.toString()}`
   : API_URL;


 if (catalogStatus) catalogStatus.textContent = "Consultando la API...";


 try {
   const respuesta = await fetch(endpoint);


   if (!respuesta.ok) {
     throw new Error(`Error HTTP ${respuesta.status}`);
   }


   const productos = await respuesta.json();


   if (!Array.isArray(productos)) {
     throw new Error("La API no devolvió una lista de productos.");
   }


   mostrarProductos(productos);


   if (catalogStatus) {
     catalogStatus.textContent = productos.length
       ? `${productos.length} producto(s) encontrado(s) mediante la API.`
       : "No se encontraron productos con esos criterios.";
   }
 } catch (error) {
   console.error("Error al consumir la API:", error);
   if (catalogStatus) {
     catalogStatus.textContent =
       "No se pudo conectar con la API. Comprueba que el servidor esté iniciado.";
   }
   productsContainer.innerHTML = "";
 }
}


// 4. Construye las tarjetas con la información recibida.
function mostrarProductos(productos) {
 productsContainer.innerHTML = "";


 if (productos.length === 0) {
   productsContainer.innerHTML =
     '<p class="catalog__empty">No hay productos para mostrar.</p>';
   return;
 }


 productos.forEach(producto => {
   const tarjeta = document.createElement("article");
   tarjeta.className = "product-card";


   const imagenContenedor = document.createElement("div");
   imagenContenedor.className = "product-card__image-container";


   const imagen = document.createElement("img");
   imagen.className = "product-card__image";
   imagen.src = producto.image;
   imagen.alt = producto.name;
   imagen.loading = "lazy";
   imagen.onerror = () => {
     imagen.alt = `Imagen no disponible para ${producto.name}`;
     imagen.style.display = "none";
   };
   imagenContenedor.appendChild(imagen);


   const contenido = document.createElement("div");
   contenido.className = "product-card__content";


   const etiqueta = document.createElement("span");
   etiqueta.className = "product-card__tag";
   etiqueta.textContent = producto.tag;


   const titulo = document.createElement("h3");
   titulo.className = "product-card__title";
   titulo.textContent = producto.name;


   const descripcion = document.createElement("p");
   descripcion.className = "product-card__description";
   descripcion.textContent = producto.description;


   const acciones = document.createElement("div");
   acciones.className = "product-card__actions";


   const enlaceCategoria = document.createElement("a");
   enlaceCategoria.className = "text-link";
   enlaceCategoria.href = producto.page;
   enlaceCategoria.textContent = "Ver categoría →";


   const enlaceApple = document.createElement("a");
   enlaceApple.className = "button button--primary";
   enlaceApple.href = producto.officialUrl;
   enlaceApple.target = "_blank";
   enlaceApple.rel = "noopener noreferrer";
   enlaceApple.textContent = "Ver en Apple ↗";


   acciones.append(enlaceCategoria, enlaceApple);
   contenido.append(etiqueta, titulo, descripcion, acciones);
   tarjeta.append(imagenContenedor, contenido);
   productsContainer.appendChild(tarjeta);
 });
}


// 5. Buscar y filtrar vuelve a consultar la API.
if (searchInput) {
 searchInput.addEventListener("input", cargarProductos);
}


if (categoryFilter) {
 categoryFilter.addEventListener("change", cargarProductos);
}


// 6. Carga inicial.
cargarProductos();
