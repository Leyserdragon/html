// Base de datos simulada de recetas
const recetasPredefinidas = [
    { nombre: "Tortilla de Tomate y Huevo", ingredientes: ["huevo", "tomate"] },
    { nombre: "Ensalada Fresca", ingredientes: ["tomate", "lechuga", "pepino"] },
    { nombre: "Arroz con Pollo", ingredientes: ["pollo", "arroz"] },
    { nombre: "Cereal con Leche", ingredientes: ["leche", "cereal"] },
    { nombre: "Puré de Papas", ingredientes: ["papa", "leche"] }
];

// Cargar alimentos desde localStorage o iniciar vacío
let nevera = JSON.parse(localStorage.getItem('nevera')) || [];

// Elementos del DOM
const foodForm = document.getElementById('food-form');
const foodNameInput = document.getElementById('food-name');
const expiryDateInput = document.getElementById('expiry-date');
const foodListContainer = document.getElementById('food-list');
const btnRecipes = document.getElementById('btn-recipes');
const recipesSection = document.getElementById('recipes-section');
const recipesContainer = document.getElementById('recipes-container');

// Escuchar el envío del formulario
foodForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const nuevoAlimento = {
        id: Date.now(),
        nombre: foodNameInput.value.trim(),
        fecha: expiryDateInput.value
    };

    nevera.push(nuevoAlimento);
    actualizarStorageYVista();
    foodForm.reset();
});

// Función para calcular días restantes y retornar el estado (badge)
function calcularEstado(fechaVencimiento) {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0); // Normalizar horas
    const fechaVence = new Date(fechaVencimiento);
    fechaVence.setHours(0, 0, 0, 0);

    // Diferencia en milisegundos convertida a días
    const diferenciaTiempo = fechaVence - hoy;
    const diasRestantes = Math.ceil(diferenciaTiempo / (1000 * 60 * 60 * 24));

    if (diasRestantes < 0) {
        return { texto: "Vencido", clase: "status-danger" };
    } else if (diasRestantes <= 2) {
        return { texto: `¡Vence en ${diasRestantes} días!`, clase: "status-warning" };
    } else {
        return { texto: `Fresco (${diasRestantes} días)`, clase: "status-fresh" };
    }
}

// Renderizar la lista de alimentos en la tabla
function renderizarAlimentos() {
    foodListContainer.innerHTML = '';

    if (nevera.length === 0) {
        foodListContainer.innerHTML = `<tr><td colspan="4" style="text-align:center;">La nevera está vacía 🥫</td></tr>`;
        return;
    }

    nevera.forEach(alimento => {
        const estado = calcularEstado(alimento.fecha);

        const fila = document.createElement('tr');
        fila.innerHTML = `
            <strong>${alimento.nombre}</strong>
            <td>${alimento.fecha}</td>
            <td><span class="badge ${estado.clase}">${estado.texto}</span></td>
            <td><button class="btn-delete" onclick="eliminarAlimento(${alimento.id})">Eliminar</button></td>
        `;
        foodListContainer.appendChild(fila);
    });
}

// Eliminar alimento por ID
window.eliminarAlimento = function (id) {
    nevera = nevera.filter(alimento => alimento.id !== id);
    actualizarStorageYVista();
    // Ocultar recetas si se borran ingredientes para actualizar
    recipesSection.classList.add('hidden');
};

// Sincronizar datos
function actualizarStorageYVista() {
    localStorage.setItem('nevera', JSON.stringify(nevera));
    renderizarAlimentos();
}

// Motor lógico de sugerencia de recetas
btnRecipes.addEventListener('click', () => {
    recipesContainer.innerHTML = '';

    if (nevera.length === 0) {
        alert("¡Primero añade algunos ingredientes a tu nevera!");
        return;
    }

    // Obtener array de nombres de alimentos en minúsculas
    const misIngredientes = nevera.map(item => item.nombre.toLowerCase());

    // Filtrar recetas que contengan AL MENOS UNO de los ingredientes de la nevera
    const recetasFiltradas = recetasPredefinidas.filter(receta => {
        return receta.ingredientes.some(ing => {
            // Verifica si algún ingrediente de la receta está incluido en la lista del usuario
            return misIngredientes.some(miIng => miIng.includes(ing) || ing.includes(miIng));
        });
    });

    // Mostrar resultados
    if (recetasFiltradas.length > 0) {
        recetasFiltradas.forEach(receta => {
            const card = document.createElement('div');
            card.className = 'recipe-card';
            card.innerHTML = `
                <h3>${receta.nombre}</h3>
                <p style="font-size:0.85rem; color:#666;">Usa: ${receta.ingredientes.join(', ')}</p>
            `;
            recipesContainer.appendChild(card);
        });
    } else {
        recipesContainer.innerHTML = `<p>No encontramos recetas exactas con tus ingredientes actuales. ¡Intenta agregando huevos, tomates o leche!</p>`;
    }

    recipesSection.classList.remove('hidden');
});

// Inicializar la app al cargar la página
renderizarAlimentos();