// --- Elementos del DOM ---
const formEmpleado = document.getElementById('form-empleado');
const editIndexEmpleado = document.getElementById('edit-index-empleado');
const formTituloEmpleado = document.getElementById('form-titulo-empleado');
const btnSubmitEmpleado = document.getElementById('btn-submit-empleado');
const textSubmitEmpleado = document.getElementById('text-submit-empleado');
const btnCancelarEmpleado = document.getElementById('btn-cancelar-empleado');

const tablaEmpleadosBody = document.querySelector('#tabla-empleados tbody');
const filtroEmpleado = document.getElementById('filtro-empleado');

// --- Carga Inicial desde LocalStorage ---
let listaEmpleados = JSON.parse(localStorage.getItem('empleados_telollevo')) || [];

// --- Función: Generar ID de Empleado Autoincremental Seguro ---
function generarSiguienteIdEmpleado() {
    if (listaEmpleados.length === 0) return "EMP-1";
    
    // Filtramos la parte numérica de los identificadores string (ej: "EMP-3" -> 3)
    const numerosId = listaEmpleados.map(e => {
        const partes = e.idEmpleado.split('-');
        return parseInt(partes[1]) || 0;
    });
    
    const maxNumero = Math.max(...numerosId);
    return `EMP-${maxNumero + 1}`;
}

// --- Renderizar Tabla de Empleados ---
function renderizarTablaEmpleados(empleadosAMostrar = listaEmpleados) {
    tablaEmpleadosBody.innerHTML = '';

    if (empleadosAMostrar.length === 0) {
        tablaEmpleadosBody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:gray;">No se encontraron empleados registrados.</td></tr>`;
        return;
    }

    empleadosAMostrar.forEach((empleado) => {
        const fila = document.createElement('tr');

        // Localizar el índice real en el arreglo base (clave para tablas filtradas)
        const indiceReal = listaEmpleados.findIndex(e => e.idEmpleado === empleado.idEmpleado);

        fila.innerHTML = `
            <td><span class="badge-id-empleado">${empleado.idEmpleado}</span></td>
            <td>${empleado.nombre}</td>
            <td>${empleado.apellido}</td>
            <td>${empleado.cedula}</td>
            <td>
                <button class="btn-action btn-edit" onclick="prepararEdicionEmpleado(${indiceReal})" title="Editar"><i class="fa-solid fa-pen"></i></button>
                <button class="btn-action btn-delete" onclick="borrarEmpleado(${indiceReal})" title="Eliminar"><i class="fa-solid fa-trash"></i></button>
            </td>
        `;
        tablaEmpleadosBody.appendChild(fila);
    });
}

// --- Actualizar LocalStorage ---
function actualizarLocalStorageEmpleados() {
    localStorage.setItem('empleados_telollevo', JSON.stringify(listaEmpleados));
}

// --- Enviar Formulario (Guardar / Actualizar) ---
formEmpleado.addEventListener('submit', function(e) {
    e.preventDefault();

    const nombre = document.getElementById('nombre-empleado').value.trim();
    const apellido = document.getElementById('apellido-empleado').value.trim();
    const cedula = document.getElementById('cedula-empleado').value.trim();
    const indexAIngresar = parseInt(editIndexEmpleado.value);

    if (indexAIngresar === -1) {
        // MODO: REGISTRAR NUEVO EMPLEADO
        const nuevoIdEmpleado = generarSiguienteIdEmpleado();
        const nuevoEmpleado = {
            idEmpleado: nuevoIdEmpleado,
            nombre: nombre,
            apellido: apellido,
            cedula: cedula
        };
        listaEmpleados.push(nuevoEmpleado);
    } else {
        // MODO: ACTUALIZAR EXISTENTE
        listaEmpleados[indexAIngresar].nombre = nombre;
        listaEmpleados[indexAIngresar].apellido = apellido;
        listaEmpleados[indexAIngresar].cedula = cedula;
        cancelarEdicionEmpleadoLimpiar();
    }

    actualizarLocalStorageEmpleados();
    renderizarTablaEmpleados();
    formEmpleado.reset();
    filtroEmpleado.value = ''; // Resetea la barra de búsqueda para refrescar la vista completa
});

// --- Cargar Datos en Formulario para Editar ---
window.prepararEdicionEmpleado = function(index) {
    const emp = listaEmpleados[index];
    
    editIndexEmpleado.value = index;
    document.getElementById('nombre-empleado').value = emp.nombre;
    document.getElementById('apellido-empleado').value = emp.apellido;
    document.getElementById('cedula-empleado').value = emp.cedula;

    // Cambiar la UI al modo activo de edición
    formTituloEmpleado.innerHTML = `<i class="fa-solid fa-user-gear"></i> Modificando Perfil ${emp.idEmpleado}`;
    textSubmitEmpleado.innerText = "Actualizar Datos";
    btnSubmitEmpleado.classList.add('modo-edit');
    btnCancelarEmpleado.style.display = "block";
    
    window.scrollTo({top: 0, behavior: 'smooth'});
};

// --- Cancelar Edición ---
btnCancelarEmpleado.addEventListener('click', cancelarEdicionEmpleadoLimpiar);

function cancelarEdicionEmpleadoLimpiar() {
    editIndexEmpleado.value = "-1";
    formTituloEmpleado.innerHTML = `<i class="fa-solid fa-user-tie"></i> Registrar Empleado`;
    textSubmitEmpleado.innerText = "Guardar Empleado";
    btnSubmitEmpleado.classList.remove('modo-edit');
    btnCancelarEmpleado.style.display = "none";
    formEmpleado.reset();
}

// --- Eliminar Registro ---
window.borrarEmpleado = function(index) {
    const emp = listaEmpleados[index];
    if (confirm(`¿Estás seguro de que deseas dar de baja permanentemente al empleado ${emp.idEmpleado} (${emp.nombre} ${emp.apellido})?`)) {
        listaEmpleados.splice(index, 1);
        
        // Manejo seguro del índice de edición en caso de borrado simultáneo
        if (parseInt(editIndexEmpleado.value) === index) {
            cancelarEdicionEmpleadoLimpiar();
        } else if (parseInt(editIndexEmpleado.value) > index) {
            editIndexEmpleado.value = parseInt(editIndexEmpleado.value) - 1;
        }

        actualizarLocalStorageEmpleados();
        renderizarTablaEmpleados();
    }
};

// --- Filtrado en Tiempo Real (Busca por ID, Nombre, Apellido o Cédula) ---
filtroEmpleado.addEventListener('input', function(e) {
    const termino = e.target.value.toLowerCase();
    
    const filtrados = listaEmpleados.filter(emp => {
        return (
            emp.idEmpleado.toLowerCase().includes(termino) ||
            emp.nombre.toLowerCase().includes(termino) ||
            emp.apellido.toLowerCase().includes(termino) ||
            emp.cedula.includes(termino)
        );
    });
    
    renderizarTablaEmpleados(filtrados);
});

// --- Inicialización de Carga ---
document.addEventListener('DOMContentLoaded', () => {
    renderizarTablaEmpleados();
});