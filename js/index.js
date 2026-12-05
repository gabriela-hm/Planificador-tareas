const taskManager = new TaskManager();
taskManager.load();
taskManager.render();

console.log("Tareas recuperadas:", taskManager.tasks);

//FONDO WEB
document.addEventListener("DOMContentLoaded", () => {
  const misImagenes = [
    {
      url: "img/Berglandschaft.jpg",
      titulo: "Primera Obra de Arte",
      autor: "Artista 1, 1889",
      descripcion: "Descripción de prueba para la primera obra.",
    },
    {
      url: "img/boote in der.jpg",
      titulo: "Segunda Obra de Arte",
      autor: "Artista 2, 1905",
      descripcion: "Descripción de prueba para la segunda obra.",
    },
    {
      url: "img/florence.jpg",
      titulo: "Florence",
      autor: "Vista histórica",
      descripcion:
        "Representación artística de la hermosa ciudad de Florencia.",
    },
  ];

  let indiceActual = 0;

  function cambiarFondo(index) {
    const obra = misImagenes[index];
    //  la imagen al body de forma limpia
    document.body.style.backgroundImage = `url('${obra.url}')`;
    document.body.style.backgroundSize = "cover";
    document.body.style.backgroundPosition = "center";
    document.body.style.backgroundAttachment = "fixed";

    //  los textos del cuadro flotante inferior
    document.getElementById("arteTitulo").textContent = obra.titulo;
    document.getElementById("arteAutor").textContent = obra.autor;
    document.getElementById("arteDescripcion").textContent = obra.descripcion;
  }

  // Cargar una imagen aleatoria al abrir la web
  indiceActual = Math.floor(Math.random() * misImagenes.length);
  cambiarFondo(indiceActual);

  //  clic en el cuadro flotante de abajo, cambia a la siguiente imagen
  const cuadroArte = document.getElementById("cuadroArteInfo");
  if (cuadroArte) {
    cuadroArte.style.cursor = "pointer";
    cuadroArte.title = "Haz clic para cambiar de obra de arte";

    cuadroArte.addEventListener("click", () => {
      indiceActual = (indiceActual + 1) % misImagenes.length;
      cambiarFondo(indiceActual);
    });
  }
  //---------------------------------------------------------------------------------------------------------------------
  //SUBRAYADO DE TAREA COMPLETADA
  document.querySelector(".lista-tareas").addEventListener("change", (event) => {
    if (event.target.classList.contains("check-completar")) {
      const tarjetaTarea = event.target.closest(".tarjeta-tarea");
      const taskId = Number(tarjetaTarea.dataset.taskId);

      const task = taskManager.getTaskById(taskId);

      if (task) {
        if(event.target.checked && task.subtareas.length > 0) {
          const todasCompletadas = task.subtareas.every((subtarea, index) => 
            task.subtareasCompletadas[index] === true);
          if (!todasCompletadas) {
            event.target.checked = false;
            const aviso = tarjetaTarea.querySelector(".aviso-subtareas");
            aviso?.classList.remove("d-none");
            return;
          }
        }

        task.status = event.target.checked ? "COMPLETADA" : "PENDIENTE";
        
        taskManager.save();
        taskManager.render(filtroActual, filtroPrioridad.value, buscadorTarea.value);
      }
    }
  });



  //----------------------------------------------------------------------------------------------------------------------
  //ELIMINAR TAREA
  //modal confirmacion
  const modalConfirmacion = document.querySelector("#modalConfirmacion");
  const tituloConfirmacion = document.querySelector("#tituloConfirmacion");
  const mensajeConfirmacion = document.querySelector("#mensajeConfirmacion");
  const botonCancelarConfirmacion = document.querySelector("#cancelarConfirmacion");
  const botonAceptarConfirmacion = document.querySelector("#aceptarConfirmacion");

  let accionConfirmada = null;
  function mostrarConfirmacion(titulo, mensaje, accion, textoAceptar = "Sí, eliminar") {
    tituloConfirmacion.textContent = titulo;
    mensajeConfirmacion.textContent = mensaje;
    botonAceptarConfirmacion.textContent = textoAceptar;

    accionConfirmada = accion;
    modalConfirmacion.classList.remove("d-none");
  }

  botonCancelarConfirmacion.addEventListener("click", () => {
    modalConfirmacion.classList.add("d-none");
    accionConfirmada = null;
  });

  botonAceptarConfirmacion.addEventListener("click", () => {
    if (accionConfirmada) {
      accionConfirmada();
    }

    modalConfirmacion.classList.add("d-none");
    accionConfirmada = null;
  });

  // eliminar taarea
  document.addEventListener("click", (event) => {
    const botonEliminar = event.target.closest(".delete-button");

    if (!botonEliminar) return;

    const tarjetaTarea = botonEliminar.closest(".tarjeta-tarea");

    if (tarjetaTarea) {
      const taskId = Number(tarjetaTarea.dataset.taskId);

      mostrarConfirmacion(
        "¿Eliminar tarea?",
        "¿Estás seguro de eliminar esta tarea? Esta acción no se puede deshacer.",
        () => {
          taskManager.deleteTask(taskId);
          taskManager.save();
          tarjetaTarea.remove();

          console.log("Tareas después de eliminar:", taskManager.tasks);
        }
      );
    }
  });
  //----------------------------------------------------------------------------------------------------------------------
  //TACHADO DE SUBTAREA COMPLETADA
  document.addEventListener("change", (event) => {
    if (!event.target.matches(".check-subtarea")) {
      return;
    }

    const subtareaItem = event.target.closest(".subtarea-item");
    const subtareaTexto = subtareaItem?.querySelector(".subtarea-text");
    const tarjetaTarea = subtareaItem?.closest(".tarjeta-tarea");
    const task = tarjetaTarea
      ? taskManager.getTaskById(Number(tarjetaTarea.dataset.taskId))
      : null;
    const indiceSubtarea = Number(subtareaItem?.dataset.subtareaIndex);

    if (
      !task ||
      !subtareaTexto ||
      !Number.isInteger(indiceSubtarea) ||
      indiceSubtarea < 0 ||
      indiceSubtarea >= task.subtareas.length
    ) {
      return;
    }

    const completada = event.target.checked;
    subtareaTexto.classList.toggle("subtarea-completada", completada);
    task.subtareasCompletadas[indiceSubtarea] = completada;
    if (!completada && task.status === "COMPLETADA"){
      task.status = "PENDIENTE";
      taskManager.save();
      taskManager.render(filtroActual, filtroPrioridad.value, buscadorTarea.value);
      return;
    }

    const todasCompletadas = task.subtareas.every((subtarea, index) =>
      task.subtareasCompletadas[index] === true
    );

    if(todasCompletadas){
      tarjetaTarea.querySelector(".aviso-subtareas")?.classList.add("d-none")
    }

    taskManager.save();
  });
  //--------------------------------------------------------------------------------------------
  //VALIDACION DE CAMPOS FORMULARIO NUEVA TAREA
  function validFormFieldInput(data) {
    let isValid = true; 

    if (!data.titulo || data.titulo.trim() === "") {
      console.log("Realiza un ajuste: El nombre no puede estar vacío.");
      isValid = false;
    }

    if (!data.categoria || data.categoria.trim() === "") {
      console.log("Realiza un ajuste: Tienes que elegir una categoria.");
      isValid = false;
    }

    if (!data.fecha || data.fecha.trim() === "") {
      console.log("Realiza un ajuste: Tienes que elegir una fecha.");
      isValid = false;
    }

    return isValid;
  }
  //capturar los daots al enviar el formulario
  const formNuevaTarea = document.querySelector("#formNuevaTarea");
  let tareaEditandoId = null;
  let formularioModificado = false;

  if (formNuevaTarea) {
    const tituloTareaInput = document.querySelector("#tituloTarea");
    const tituloTareaError = document.querySelector("#tituloTareaError");
    const fechaTareaError = document.querySelector("#fechaTareaError");

    //detectar cambios en el formulario
    formNuevaTarea.querySelectorAll("input, textarea").forEach((campo) => {
      campo.addEventListener("input", () => {
        formularioModificado = true;
      });
      campo.addEventListener("change", () => {
        formularioModificado = true;
      });
    });

    tituloTareaInput?.addEventListener("input", () => {
      if (tituloTareaInput.value.trim()) {
        tituloTareaError?.classList.add("d-none");
        tituloTareaError?.classList.remove("d-block");
        tituloTareaInput.classList.remove("is-invalid");
        tituloTareaInput.setAttribute("aria-invalid", "false");
      }
    });

    const reiniciarFormularioTarea = () => {
      formularioModificado = false;
      tareaEditandoId = null;
      formNuevaTarea.reset();
      document.querySelector("#modalNuevaTareaLabel").textContent = "Crear Nueva Tarea";
      document.querySelector('button[form="formNuevaTarea"]').textContent = "Guardar Tarea";
      document.querySelector('[data-target="prioridadTareaModal"] .selector-boton span').textContent = "Alta";
      document.querySelector('[data-target="categoriaTarea"] .selector-boton span').textContent = "Selecciona una categoría";
      document.querySelector(".calendario-contenedor")?.classList.add("d-none");
      tituloTareaError?.classList.add("d-none");
      tituloTareaError?.classList.remove("d-block");
      tituloTareaInput?.classList.remove("is-invalid");
      tituloTareaInput?.setAttribute("aria-invalid", "false");
      fechaTareaError?.classList.add("d-none");
      fechaTareaError?.classList.remove("d-block");
      document.querySelector("#fechaTarea")?.classList.remove("is-invalid");
      document.querySelector("#fechaTarea")?.setAttribute("aria-invalid", "false");

      const categoriaError = document.querySelector("#categoriaError");
      const categoriaSelectorButton = document.querySelector(
        '[data-target="categoriaTarea"] .selector-boton'
      );
      categoriaError?.classList.add("d-none");
      categoriaError?.classList.remove("d-block");
      categoriaSelectorButton?.classList.remove("is-invalid");
      categoriaSelectorButton?.setAttribute("aria-invalid", "false");
    };

    document
      .querySelector(".btn-nueva-tarea")
      ?.addEventListener("click", reiniciarFormularioTarea);

    const modalNuevaTarea = document.querySelector("#modalNuevaTarea");
    modalNuevaTarea.addEventListener("hide.bs.modal", (event) => {
      if (!formularioModificado) return;

      event.preventDefault();
      mostrarConfirmacion(
        "Cambios sin guardar",
        "Tienes cambios sin guardar. ¿Deseas cerrar sin guardar?",
        () => {
          formularioModificado = false;
          reiniciarFormularioTarea();
          bootstrap.Modal.getOrCreateInstance(modalNuevaTarea).hide();
        },
        "Sí, cerrar"
      );
    });

    formNuevaTarea.addEventListener("submit", function (event) {
      event.preventDefault(); // que la pagina se recargue por defecto

      //identificar campos
      const nuevaTareaNombreInput = document.querySelector("#tituloTarea");
      const descripcionInput = document.querySelector("#descripcionTarea");
      const categoriaInput = document.querySelector("#categoriaTarea");
      const fechaInput = document.querySelector("#fechaTarea");
      const prioridadInput = document.querySelector("#prioridadTareaModal");

      const formData = {
        titulo: nuevaTareaNombreInput ? nuevaTareaNombreInput.value : "",
        descripcion: descripcionInput ? descripcionInput.value : "",
        categoria: categoriaInput ? categoriaInput.value : "",
        fecha: fechaInput ? fechaInput.value : "",
        prioridad: prioridadInput ? prioridadInput.value : "",
      };

      const categoriaError = document.querySelector("#categoriaError");
      const categoriaSelectorButton = document.querySelector(
        '[data-target="categoriaTarea"] .selector-boton'
      );
      const categoriaInvalida = !formData.categoria || formData.categoria.trim() === "";
      categoriaError?.classList.toggle("d-none", !categoriaInvalida);
      categoriaError?.classList.toggle("d-block", categoriaInvalida);
      categoriaSelectorButton?.classList.toggle("is-invalid", categoriaInvalida);
      categoriaSelectorButton?.setAttribute("aria-invalid", String(categoriaInvalida));

      const tituloInvalido = !formData.titulo || formData.titulo.trim() === "";
      tituloTareaError?.classList.toggle("d-none", !tituloInvalido);
      tituloTareaError?.classList.toggle("d-block", tituloInvalido);
      nuevaTareaNombreInput?.classList.toggle("is-invalid", tituloInvalido);
      nuevaTareaNombreInput?.setAttribute("aria-invalid", String(tituloInvalido));

      const fechaInvalida = !formData.fecha || formData.fecha.trim() === "";
      fechaTareaError?.classList.toggle("d-none", !fechaInvalida);
      fechaTareaError?.classList.toggle("d-block", fechaInvalida);
      fechaInput?.classList.toggle("is-invalid", fechaInvalida);
      fechaInput?.setAttribute("aria-invalid", String(fechaInvalida));

      if (validFormFieldInput(formData)) {
        console.log("Todos los datos son correctos. Guardando tarea...");

        if(tareaEditandoId !== null) {
          const tareaExistente = taskManager.getTaskById(tareaEditandoId);

          if(tareaExistente) {
            tareaExistente.name = formData.titulo;
            tareaExistente.description = formData.descripcion;
            tareaExistente.dueDate = formData.fecha;
            tareaExistente.categoria = formData.categoria;
            tareaExistente.prioridad = formData.prioridad;
          }

          tareaEditandoId = null;
        }else {
          taskManager.addTask(
            formData.titulo,
            formData.descripcion,
            formData.fecha,
            formData.categoria,
            formData.prioridad
          );
        }

        taskManager.save();
        taskManager.render(filtroActual, filtroPrioridad.value, buscadorTarea.value);

        console.log("Tarea registrada:", taskManager.tasks);

        const modalElement = document.querySelector("#modalNuevaTarea");
        const modalInstance =
          bootstrap.Modal.getInstance(modalElement) ||
          new bootstrap.Modal(modalElement);

        
        formularioModificado = false;
        modalInstance.hide();

        reiniciarFormularioTarea();
      }
    });
  }

  //EDITAR TAREA
  document.querySelector(".lista-tareas").addEventListener("click", (event) => {
    const botonEditar = event.target.closest(".btn-editar");

    if(!botonEditar) return;

    const tarjetaTarea = botonEditar.closest(".tarjeta-tarea");
    const taskId = Number(tarjetaTarea.dataset.taskId);
    const tarea = taskManager.getTaskById(taskId);

    if(!tarea) return;
    tareaEditandoId = tarea.id;
    formularioModificado = false;

    
    document.querySelector("#tituloTarea").value = tarea.name;
    document.querySelector("#descripcionTarea").value = tarea.description;
    document.querySelector("#fechaTarea").value = tarea.dueDate;
    document.querySelector("#categoriaTarea").value = tarea.categoria;
    document.querySelector("#prioridadTareaModal").value = tarea.prioridad;

    const prioridadOpcion = document.querySelector(
      `[data-target="prioridadTareaModal"] [data-value="${tarea.prioridad}"]`
    );

    const categoriaOpcion = document.querySelector(
      `[data-target="categoriaTarea"] [data-value="${tarea.categoria}"]`
    );

    if (prioridadOpcion) {
      document.querySelector(
        `[data-target="prioridadTareaModal"] .selector-boton span`
      ).textContent = prioridadOpcion.textContent;
    }

    if (categoriaOpcion){
      document.querySelector(
        `[data-target="categoriaTarea"] .selector-boton span`
      ).textContent = categoriaOpcion.textContent;
    }

    document.querySelector("#modalNuevaTareaLabel").textContent = "Editar Tarea";
    document.querySelector('button[form="formNuevaTarea"]').textContent = "Guardar Cambios";

    const modal = new bootstrap.Modal(
      document.querySelector("#modalNuevaTarea")
    );
    modal.show();
  });
  //-----------------------------------------------------------------------------------------------------------------------------------
  // CALENDARIO PERSONALIZADO
    const calendarioPersonalizado = document.querySelector(".calendario-contenedor");
    const campoFechaTarea = document.querySelector("#fechaTarea");
    const fechaTareaError = document.querySelector("#fechaTareaError");
    const botonCalendarioFecha = document.querySelector(".btn-calendario-fecha");
    const calendarioFechas = document.querySelector(".calendario-fechas");
    const mesActual = document.querySelector(".mes-actual");

    const botonMesAnterior = document.querySelector(".mes-anterior");
    const botonMesSiguiente = document.querySelector(".mes-siguiente");
    const hoy = new Date();

    let mesCalendario = hoy.getMonth();
    let anioCalendario = hoy.getFullYear();

    const nombresMeses=[
      "Enero", "Febrero", "Marzo", "Abril",
      "Mayo", "Junio", "Julio", "Agosto",
      "Septiembre", "Octubre", "Noviembre", "Diciembre"
    ];

    function mostrarCalendario() {
      mesActual.textContent = `${nombresMeses[mesCalendario]} ${anioCalendario}`;
      calendarioFechas.innerHTML = "";

      const primerDia = new Date(anioCalendario, mesCalendario, 1);
      const ultimoDia = new Date(anioCalendario, mesCalendario + 1, 0);
      const  espaciosVacios = (primerDia.getDay() + 6) % 7;

      for (let i = 0; i < espaciosVacios; i++) {
        const espacio = document.createElement("span");
        calendarioFechas.appendChild(espacio);
      }

      for (let dia = 1; dia <= ultimoDia.getDate(); dia++) {
        const fecha = new Date(anioCalendario, mesCalendario, dia);
        const botonDia = document.createElement("button");
        botonDia.type = "button";
        botonDia.textContent = dia;
        botonDia.classList.add("dia-calendario");

        const fechaIso = [
          anioCalendario,
          String(mesCalendario + 1).padStart(2, "0"),
          String(dia).padStart(2, "0")
        ].join("-");

        const fechaHoy = new Date(
          hoy.getFullYear(),
          hoy.getMonth(),
          hoy.getDate()
        );

        if(fecha < fechaHoy){
          botonDia.disabled = true;
          botonDia.classList.add("dia-deshabilitado");
        }

        if(fechaIso === campoFechaTarea.value){
          botonDia.classList.add("dia-seleccionado");
        }

        botonDia.addEventListener("click", () =>{
          campoFechaTarea.value = fechaIso;
          campoFechaTarea.dispatchEvent(new Event("change", { bubbles: true }));
          fechaTareaError?.classList.add("d-none");
          fechaTareaError?.classList.remove("d-block");
          campoFechaTarea.classList.remove("is-invalid");
          campoFechaTarea.setAttribute("aria-invalid", "false");
          calendarioPersonalizado.classList.add("d-none");
          mostrarCalendario();
        });
        calendarioFechas.appendChild(botonDia);
      }
    }
    campoFechaTarea.addEventListener("click", () =>{
      calendarioPersonalizado.classList.toggle("d-none");
      mostrarCalendario();
    });

    botonCalendarioFecha.addEventListener("click", (event) => {
      event.preventDefault();
      calendarioPersonalizado.classList.toggle("d-none");
      mostrarCalendario();
    });

    botonMesAnterior.addEventListener("click", () => {
      if(mesCalendario === 0){
        mesCalendario= 11;
        anioCalendario--;
      }else {
        mesCalendario--;
      }
      mostrarCalendario();
    });

    botonMesSiguiente.addEventListener("click", () => {
      if(mesCalendario === 11){
          mesCalendario = 0;
          anioCalendario++;
      } else {
        mesCalendario++;
      }

      mostrarCalendario();
    });
  


  //-----------------------------------------------------------------------------------------------------------------------------------
  //SLECTORES PERSONALIZADOS
  document.querySelectorAll(".selector-personalizado").forEach((selector) =>{
    const boton = selector.querySelector(".selector-boton");
    const opciones = selector.querySelector(".selector-opciones");

    let temporizadorPrioridad;

    boton.addEventListener("click", () => {
      opciones.classList.toggle("d-none");
    });
    opciones.querySelectorAll(".selector-opcion").forEach((opcion) => {
      opcion.addEventListener("click", () => {
        const valor = opcion.dataset.value;
        const texto = opcion.textContent;

        const inputId = selector.dataset.target;
        const input = document.getElementById(inputId);

        input.value = valor;
        input.dispatchEvent(new Event("change"));
        boton.querySelector("span").textContent = texto;

        if (inputId === "categoriaTarea") {
          const categoriaError = document.querySelector("#categoriaError");
          categoriaError?.classList.add("d-none");
          categoriaError?.classList.remove("d-block");
          boton.classList.remove("is-invalid");
          boton.setAttribute("aria-invalid", "false");
        }

        if (selector.dataset.target === "filtroPrioridad") {
          clearTimeout(temporizadorPrioridad);
          temporizadorPrioridad = setTimeout(() => {
            boton.querySelector("span").textContent = "Prioridad";
          }, 3000);
        }

        opciones.classList.add("d-none");
      });
    });
  });

  //cerrar selectores al hacer clic afuera
  document.addEventListener("click", (event) => {
    document.querySelectorAll(".selector-personalizado").forEach((selector) => {
      if(!selector.contains(event.target)) {
        selector.querySelector(".selector-opciones").classList.add("d-none");
      }
    });
  });

  
  //-----------------------------------------------------------------------------------------------------
 //ABRIR SUBTAREA
  let tareaSeleccionadaId = null;
  let indiceSubtareaSeleccionada = null;
  document.querySelector(".lista-tareas").addEventListener("click", (event) =>{
    const botonSubtarea = event.target.closest(".btn-subtarea");

    if (botonSubtarea) {
      const tarjetaTarea = botonSubtarea.closest(".tarjeta-tarea");
      tareaSeleccionadaId = Number(tarjetaTarea.dataset.taskId);

      const modalSubtareaEl = document.querySelector("#modalNuevaSubtarea");
      const modalSubtareaInstance = bootstrap.Modal.getOrCreateInstance(modalSubtareaEl);

      indiceSubtareaSeleccionada = null;
      document.querySelector("#btnGuardarSubtarea").textContent = "Agregar";
      modalSubtareaInstance.show();
      return;
    }

    const botonEditarSubtarea = event.target.closest(".btn-editar-subtarea");
    const botonBorrarSubtarea = event.target.closest(".btn-borrar-subtarea");
    if (!botonEditarSubtarea && !botonBorrarSubtarea) {
      return;
    }

    const tarjetaTarea = event.target.closest(".tarjeta-tarea");
    const itemSubtarea = event.target.closest(".subtarea-item");
    if (!tarjetaTarea || !itemSubtarea) {
      return;
    }

    const task = taskManager.getTaskById(Number(tarjetaTarea.dataset.taskId));
    const indiceSubtarea = Number(itemSubtarea.dataset.subtareaIndex);
    if (
      !task ||
      !Number.isInteger(indiceSubtarea) ||
      indiceSubtarea < 0 ||
      indiceSubtarea >= task.subtareas.length
    ) {
      return;
    }

    if (botonBorrarSubtarea) {
      mostrarConfirmacion(
        "¿Eliminar subtarea?",
        "¿Estás seguro de eliminar esta subtarea? Esta acción no se puede deshacer.",
        () => {
          task.subtareas.splice(indiceSubtarea, 1);
          task.subtareasCompletadas.splice(indiceSubtarea, 1);
          taskManager.save();
          taskManager.render(filtroActual, filtroPrioridad.value, buscadorTarea.value);
        }
      );
      return;
    } else {
      tareaSeleccionadaId = task.id;
      indiceSubtareaSeleccionada = indiceSubtarea;

      const inputTituloSubtarea = document.querySelector("#tituloSubtarea");
      inputTituloSubtarea.value = task.subtareas[indiceSubtarea];

      document.querySelector("#btnGuardarSubtarea").textContent = "Editar";

      const modalSubtareaEl = document.querySelector("#modalNuevaSubtarea");
      const modalSubtareaInstance = bootstrap.Modal.getOrCreateInstance(modalSubtareaEl);

      modalSubtareaInstance.show();
      }

    taskManager.save();
    taskManager.render(filtroActual, filtroPrioridad.value, buscadorTarea.value);
  });


  //VALIDACION DE CAMPOS FORMULARIO SUBTAREA
  const formNuevaSubtarea = document.querySelector("#formNuevaSubtarea");
  const alertaErrorSubtarea = document.querySelector('#alertaErrorSubtarea');
  if (formNuevaSubtarea) {
    formNuevaSubtarea.addEventListener("submit", function (event) {
      event.preventDefault();

      const inputTituloSubtarea = document.querySelector("#tituloSubtarea");
      const textoSubtarea = inputTituloSubtarea
        ? inputTituloSubtarea.value.trim()
        : "";

      if (textoSubtarea === "") {
        console.log(
          "Realiza un ajuste: El nombre de la subtarea no puede estar vacío.",
        );

        if (alertaErrorSubtarea) {
          alertaErrorSubtarea.classList.remove("d-none");
        }
        return;
      }

      if (alertaErrorSubtarea) {
        alertaErrorSubtarea.classList.add("d-none");
      }
      console.log("Subtarea válida, Agregandi a la lista...");  
      const task = taskManager.getTaskById(tareaSeleccionadaId);
      if(task) {
        if(indiceSubtareaSeleccionada === null) {
          task.subtareas.push(textoSubtarea);
          task.subtareasCompletadas.push(false);
        } else {
          task.subtareas[indiceSubtareaSeleccionada] = textoSubtarea;
        }
        
        taskManager.save();
        taskManager.render(filtroActual, filtroPrioridad.value, buscadorTarea.value);
        indiceSubtareaSeleccionada = null;
      }

      const modalSubtareaEl = document.querySelector("#modalNuevaSubtarea");
      const modalSubtareaInstance =
        bootstrap.Modal.getInstance(modalSubtareaEl) ||
        new bootstrap.Modal(modalSubtareaEl);
      modalSubtareaInstance.hide();
      formNuevaSubtarea.reset();
    });
  }

  //-------------------------------------------------------------------------------------------------
  //FUNCIONALIDAD BOTÓN CALENDARIO
  const botonCalendario = document.querySelector(".btn-icono");
  const calendario = document.querySelector("#CalendarioFlotante");
  const contenedorCalendario = document.querySelector(".contenedor-calendario");

  if (botonCalendario && calendario) {
    botonCalendario.addEventListener("click", (event) => {
      event.stopPropagation();

      calendario.classList.toggle("activo");
    });
  }

  // Cerrar el calendario al hacer clic fuera
  document.addEventListener("click", (event) => {
    if (
      contenedorCalendario &&
      calendario &&
      !contenedorCalendario.contains(event.target)
    ) {
      calendario.classList.remove("activo");
    }
  });
  //--------------------------------------------------------------------------------------------
  // FILTRO DE BOTONES PARA LAS TAREAS (todas, completadas, pendientes)
  let filtroActual = "Todas";
  const botonesFiltro = document.querySelectorAll(".btn-filtro");
  botonesFiltro.forEach((boton) => {
    boton.addEventListener("click", () => {

      const filtroSeleccionado = boton.dataset.filtro;
      filtroActual= filtroSeleccionado;
      taskManager.render(filtroActual, filtroPrioridad.value, buscadorTarea.value);
      botonesFiltro.forEach((btn) =>{
        btn.classList.remove("active");
      });

      boton.classList.add("active");
    });
  });

  //FILTRO PRIORIDAD
  const filtroPrioridad = document.querySelector("#filtroPrioridad");
  const buscadorTarea = document.querySelector("#busquedaTarea");

  filtroPrioridad.addEventListener("change", () => {
    taskManager.render(filtroActual, filtroPrioridad.value, buscadorTarea.value);
  });

  buscadorTarea.addEventListener("input", () => {
    taskManager.render(filtroActual, filtroPrioridad.value, buscadorTarea.value);
  });

  //-----------------------------------------------------------------------------------------
  //FILTROS DESDE LAS TARJETAS DE RESUMEN
  document.querySelector("[tarjeta-total]")?.addEventListener("click", () => {
    document.querySelector('.btn-filtro[data-filtro="Todas"]')?.click();
  });

  document.querySelector("[tarjeta-completadas]")?.addEventListener("click", () => {
    document.querySelector('.btn-filtro[data-filtro="Completadas"]')?.click();
  });

  document.querySelector("[tarjeta-pendientes]")?.addEventListener("click", () =>{
    document.querySelector('.btn-filtro[data-filtro="Pendientes"]')?.click();
  });

});
