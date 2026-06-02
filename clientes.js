// --- Elementos del DOM ---
const formCliente = document.getElementById('form-cliente');
const editIndexCliente = document.getElementById('edit-index-cliente');
const formTituloCliente = document.getElementById('form-titulo-cliente');
const btnSubmitCliente = document.getElementById('btn-submit-cliente');
const textSubmitCliente = document.getElementById('text-submit-cliente');
const btnCancelarCliente = document.getElementById('btn-cancelar-cliente');

const tablaClientesBody = document.querySelector('#tabla-clientes tbody');
const filtroCliente = document.getElementById('filtro-cliente');

// --- Carga inicial desde LocalStorage ---
let listaClientes = JSON.parse(localStorage.getItem('clientes_telollevo')) || [];

// --- Función: Generar ID de Cliente Autoincremental ---
function generarSiguienteIdCliente() {
    if (listaClientes.length === 0) return "CLI-1";
    
    // Mapeamos y obtenemos el número correlativo de cada ID existente (ej. de "CLI-4" toma el 4)
    const numerosId = listaClientes.map(c => {
        const partes = c.idCliente.split('-');
        return parseInt(partes[1]) || 0;
    });
    
    const maxNumero = Math.max(...numerosId);
    return `CLI-${maxNumero + 1}`;
}

// --- Renderizar Tabla de Clientes ---
function renderizarTablaClientes(clientesAMostrar = listaClientes) {
    tablaClientesBody.innerHTML = '';

    if (clientesAMostrar.length === 0) {
        tablaClientesBody.innerHTML = `<tr><td colspan="3" style="text-align:center; color:gray;">No hay clientes registrados.</td></tr>`;
        return;
    }

    clientesAMostrar.forEach((cliente) => {
        const fila = document.createElement('tr');

        // Encontrar el índice real dentro del arreglo principal por si la tabla está filtrada
        const indiceReal = listaClientes.findIndex(c => c.idCliente === cliente.idCliente);

        fila.innerHTML = `
            <td><span class="badge-id-cliente">${cliente.idCliente}</span></td>
            <td><strong>${cliente.nombre}</strong></td>
            <td>
                <button class="btn-action btn-edit" onclick="prepararEdicionCliente(${indiceReal})" title="Editar Cliente"><i class="fa-solid fa-pen"></i></button>
                <button class="btn-action btn-delete" onclick="borrarCliente(${indiceReal})" title="Eliminar Cliente"><i class="fa-solid fa-trash"></i></button>
            </td>
        `;
        tablaClientesBody.appendChild(fila);
    });
}

// --- Guardar en LocalStorage ---
function actualizarLocalStorageClientes() {
    localStorage.setItem('clientes_telollevo', JSON.stringify(listaClientes));
}

// --- Procesar Formulario (Crear / Editar) ---
formCliente.addEventListener('submit', function(e) {
    e.preventDefault();

    const nombreIngresado = document.getElementById('nombre-cliente').value.trim();
    const indexAIngresar = parseInt(editIndexCliente.value);

    if (indexAIngresar === -1) {
        // MODO: REGISTRAR NUEVO CLIENTE
        const nuevoIdCliente = generarSiguienteIdCliente();
        const nuevoCliente = {
            idCliente: nuevoIdCliente,
            nombre: nombreIngresado
        };
        listaClientes.push(nuevoCliente);
    } else {
        // MODO: EDITAR CLIENTE EXISTENTE (Conserva su ID original)
        listaClientes[indexAIngresar].nombre = nombreIngresado;
        cancelarEdicionClienteLimpiar();
    }

    actualizarLocalStorageClientes();
    renderizarTablaClientes();
    formCliente.reset();
    filtroCliente.value = ''; // Resetea el filtro para visualizar los cambios completos
});

// --- Cargar Datos para Editar ---
window.prepararEdicionCliente = function(index) {
    const cliente = listaClientes[index];
    
    editIndexCliente.value = index;
    document.getElementById('nombre-cliente').value = cliente.nombre;

    // Cambiar estilos de la UI a modo edición
    formTituloCliente.innerHTML = `<i class="fa-solid fa-user-gear"></i> Editando Cliente ${cliente.idCliente}`;
    textSubmitCliente.innerText = "Actualizar Cliente";
    btnSubmitCliente.classList.add('modo-edit');
    btnCancelarCliente.style.display = "block";
    
    window.scrollTo({top: 0, behavior: 'smooth'});
};

// --- Cancelar Acción de Edición ---
btnCancelarCliente.addEventListener('click', cancelarEdicionClienteLimpiar);

function cancelarEdicionClienteLimpiar() {
    editIndexCliente.value = "-1";
    formTituloCliente.innerHTML = `<i class="fa-solid fa-user-plus"></i> Registrar Nuevo Cliente`;
    textSubmitCliente.innerText = "Guardar Cliente";
    btnSubmitCliente.classList.remove('modo-edit');
    btnCancelarCliente.style.display = "none";
    formCliente.reset();
}

// --- Eliminar Cliente ---
window.borrarCliente = function(index) {
    const cliente = listaClientes[index];
    if (confirm(`¿Estás seguro de que deseas eliminar permanentemente al cliente ${cliente.idCliente} (${cliente.nombre})?`)) {
        listaClientes.splice(index, 1);
        
        // Si borramos el registro que se estaba editando, reiniciamos el formulario
        if (parseInt(editIndexCliente.value) === index) {
            cancelarEdicionClienteLimpiar();
        } else if (parseInt(editIndexCliente.value) > index) {
            editIndexCliente.value = parseInt(editIndexCliente.value) - 1;
        }

        actualizarLocalStorageClientes();
        renderizarTablaClientes();
    }
};

// --- Filtrado en Tiempo Real (Filtra por ID o por Nombre) ---
filtroCliente.addEventListener('input', function(e) {
    const termino = e.target.value.toLowerCase();
    
    const clientesFiltrados = listaClientes.filter(cliente => {
        return (
            cliente.idCliente.toLowerCase().includes(termino) ||
            cliente.nombre.toLowerCase().includes(termino)
        );
    });
    
    renderizarTablaClientes(clientesFiltrados);
});

// --- Inicialización al Cargar la Página ---
document.addEventListener('DOMContentLoaded', () => {
    renderizarTablaClientes();
});