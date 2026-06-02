// --- Elementos del DOM ---
const formPedido = document.getElementById('form-pedido');
const editIndexInput = document.getElementById('edit-index');
const formTitulo = document.getElementById('form-titulo');
const btnSubmitForm = document.getElementById('btn-submit-form');
const textSubmit = document.getElementById('text-submit');
const btnCancelarEdit = document.getElementById('btn-cancelar-edit');

const tablaPedidosBody = document.querySelector('#tabla-pedidos tbody');
const filtroBusqueda = document.getElementById('filtro-busqueda');
const btnPdf = document.getElementById('btn-pdf');

// --- Carga inicial desde LocalStorage ---
let listaPedidos = JSON.parse(localStorage.getItem('pedidos_telollevo')) || [];

// --- Función para calcular precio por distancia ---
function calcularPrecio(distancia) {
    if (distancia >= 0 && distancia <= 5) return 200.00;
    if (distancia >= 6 && distancia <= 9) return 250.00;
    if (distancia >= 10 && distancia <= 13) return 300.00;
    if (distancia >= 14 && distancia <= 17) return 350.00;
    if (distancia >= 18 && distancia <= 22) return 400.00;
    if (distancia >= 23 && distancia <= 35) return 500.00;
    return null; 
}

// --- Generar ID Autoincremental Seguro ---
function generarSiguienteId() {
    if (listaPedidos.length === 0) return "TL-1";
    const numerosId = listaPedidos.map(p => {
        const partes = p.idPedido.split('-');
        return parseInt(partes[1]) || 0;
    });
    const maxNumero = Math.max(...numerosId);
    return `TL-${maxNumero + 1}`;
}

// --- Renderizar la tabla ---
function renderizarTabla(pedidosAMostrar = listaPedidos) {
    tablaPedidosBody.innerHTML = '';

    if (pedidosAMostrar.length === 0) {
        tablaPedidosBody.innerHTML = `<tr><td colspan="10" style="text-align:center; color:gray;">No se encontraron registros.</td></tr>`;
        return;
    }

    pedidosAMostrar.forEach((pedido) => {
        const fila = document.createElement('tr');
        const toneEstatus = pedido.estatus === 'Pendiente' ? 'status-pendiente' : 'status-entregado';

        // Encontrar el índice absoluto/real en la lista global
        const indiceReal = listaPedidos.findIndex(p => p.idPedido === pedido.idPedido);

        fila.innerHTML = `
            <td><span class="badge-id">${pedido.idPedido}</span></td>
            <td>${pedido.fecha}</td>
            <td>${pedido.hora}</td>
            <td><strong>${pedido.idCliente}</strong></td>
            <td>${pedido.idEmpleado}</td>
            <td>${pedido.descripcion}</td>
            <td>${pedido.distancia} km</td>
            <td><strong>RD$ ${pedido.precio.toFixed(2)}</strong></td>
            <td>
                <select class="status-select ${toneEstatus}" data-index="${indiceReal}">
                    <option value="Pendiente" ${pedido.estatus === 'Pendiente' ? 'selected' : ''}>Pendiente</option>
                    <option value="Entregado" ${pedido.estatus === 'Entregado' ? 'selected' : ''}>Entregado</option>
                </select>
            </td>
            <td class="no-pdf">
                <button class="btn-action btn-edit" onclick="prepararEdicion(${indiceReal})" title="Editar"><i class="fa-solid fa-pen"></i></button>
                <button class="btn-action btn-delete" onclick="borrarPedido(${indiceReal})" title="Eliminar"><i class="fa-solid fa-trash"></i></button>
            </td>
        `;
        tablaPedidosBody.appendChild(fila);
    });

    // Eventos para los selectores de cambio rápido de estado
    document.querySelectorAll('.status-select').forEach(select => {
        select.addEventListener('change', actualizarEstatus);
    });
}

// --- Guardar en LocalStorage ---
function actualizarLocalStorage() {
    localStorage.setItem('pedidos_telollevo', JSON.stringify(listaPedidos));
}

// --- Procesar Formulario (Guardar Nuevo o Editar Existente) ---
formPedido.addEventListener('submit', function(e) {
    e.preventDefault();

    const distancia = parseFloat(document.getElementById('distancia').value);
    const precioCalculado = calcularPrecio(distancia);

    if (precioCalculado === null) {
        alert('❌ Error: Área sin cobertura. La distancia no puede exceder los 35 km.');
        return;
    }

    const indexAIngresar = parseInt(editIndexInput.value);

    if (indexAIngresar === -1) {
        // MODO: REGISTRAR NUEVO
        const ahora = new Date();
        const fecha = ahora.toLocaleDateString('es-DO');
        const hora = adaptersHoraFormat(ahora);
        const nuevoIdPedido = generarSiguienteId();

        const nuevoPedido = {
            idPedido: nuevoIdPedido,
            fecha: fecha,
            hora: hora,
            idCliente: document.getElementById('id-cliente').value.trim(),
            idEmpleado: document.getElementById('id-empleado').value.trim(),
            descripcion: document.getElementById('descripcion-pedido').value.trim(),
            distancia: distancia,
            precio: precioCalculado,
            estatus: 'Pendiente'
        };
        listaPedidos.push(nuevoPedido);
    } else {
        // MODO: EDITAR EXISTENTE (Mantiene ID, Fecha, Hora y Estado original)
        listaPedidos[indexAIngresar].idCliente = document.getElementById('id-cliente').value.trim();
        listaPedidos[indexAIngresar].idEmpleado = document.getElementById('id-empleado').value.trim();
        listaPedidos[indexAIngresar].descripcion = document.getElementById('descripcion-pedido').value.trim();
        listaPedidos[indexAIngresar].distancia = distancia;
        listaPedidos[indexAIngresar].precio = precioCalculado;
        
        cancelarEdicionLimpiar();
    }

    actualizarLocalStorage();
    renderizarTabla();
    formPedido.reset();
    filtroBusqueda.value = ""; // Limpia filtro al procesar
});

// Helper formato hora corta
function adaptersHoraFormat(dateObj) {
    return dateObj.toLocaleTimeString('es-DO', { hour: '2-digit', minute: '2-digit' });
}

// --- Cambiar Estatus Directo ---
function actualizarEstatus(e) {
    const index = e.target.getAttribute('data-index');
    listaPedidos[index].estatus = e.target.value;
    actualizarLocalStorage();
    renderizarTabla(); 
}

// --- Cargar datos para Editar ---
window.prepararEdicion = function(index) {
    const pedido = listaPedidos[index];
    
    editIndexInput.value = index;
    document.getElementById('id-cliente').value = pedido.idCliente;
    document.getElementById('id-empleado').value = pedido.idEmpleado;
    document.getElementById('descripcion-pedido').value = pedido.descripcion;
    document.getElementById('distancia').value = pedido.distancia;

    // Cambiar interfaz visual a modo Edición
    formTitulo.innerHTML = `<i class="fa-solid fa-pen-to-square"></i> Editando Pedido ${pedido.idPedido}`;
    textSubmit.innerText = "Actualizar Pedido";
    btnSubmitForm.classList.add('modo-edit');
    btnCancelarEdit.style.display = "block";
    
    window.scrollTo({top: 0, behavior: 'smooth'}); // Sube la pantalla al formulario
}

// --- Cancelar Edición ---
btnCancelarEdit.addEventListener('click', cancelarEdicionLimpiar);

function cancelarEdicionLimpiar() {
    editIndexInput.value = "-1";
    formTitulo.innerHTML = `<i class="fa-solid fa-square-plus"></i> Registrar Nuevo Pedido`;
    textSubmit.innerText = "Guardar Pedido";
    btnSubmitForm.classList.remove('modo-edit');
    btnCancelarEdit.style.display = "none";
    formPedido.reset();
}

// --- Borrar Registro ---
window.borrarPedido = function(index) {
    const pedido = listaPedidos[index];
    if (confirm(`¿Estás seguro de que deseas eliminar permanentemente el pedido ${pedido.idPedido}?`)) {
        listaPedidos.splice(index, 1);
        
        // Si borramos el registro que se estaba editando en ese momento, cancelamos el estado de edición
        if (parseInt(editIndexInput.value) === index) {
            cancelarEdicionLimpiar();
        } else if (parseInt(editIndexInput.value) > index) {
            // Reajusta el índice si se eliminó un elemento previo
            editIndexInput.value = parseInt(editIndexInput.value) - 1;
        }

        actualizarLocalStorage();
        renderizarTabla();
    }
}

// --- Filtrado en Tiempo Real ---
filtroBusqueda.addEventListener('input', function(e) {
    const termino = e.target.value.toLowerCase();
    const pedidosFiltrados = listaPedidos.filter(pedido => {
        return (
            pedido.idPedido.toLowerCase().includes(termino) ||
            pedido.idCliente.toLowerCase().includes(termino) ||
            pedido.descripcion.toLowerCase().includes(termino) ||
            pedido.idEmpleado.toLowerCase().includes(termino) ||
            pedido.estatus.toLowerCase().includes(termino)
        );
    });
    renderizarTabla(pedidosFiltrados);
});

// --- Exportar PDF ---
btnPdf.addEventListener('click', function() {
    if (listaPedidos.length === 0) {
        alert('No hay registros de pedidos para exportar.');
        return;
    }

    // Ocultar temporalmente los botones de acción para que el PDF salga limpio
    const elementosAccion = document.querySelectorAll('.no-pdf');
    elementosAccion.forEach(el => el.style.visibility = 'hidden');

    const elemento = document.getElementById('contenedor-tabla-pdf');
    const opciones = {
        margin:       0.4,
        filename:     'Reporte_Pedidos_TeLoLlevo.pdf',
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { scale: 2 },
        jsPDF:        { unit: 'in', format: 'letter', orientation: 'landscape' }
    };

    html2pdf().set(opciones).from(elemento).save().then(() => {
        // Restaurar visibilidad de las acciones en la web tras renderizar el PDF
        elementosAccion.forEach(el => el.style.visibility = 'visible');
    });
});

// --- Inicialización ---
document.addEventListener('DOMContentLoaded', () => {
    renderizarTabla();
});