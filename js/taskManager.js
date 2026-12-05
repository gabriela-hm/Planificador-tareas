class TaskManager {
  constructor(currentId = 0) {
    this.tasks = [];
    this.currentId = currentId;
  }

  addTask(name, description, dueDate, categoria, prioridad) {
    this.currentId++;

    this.tasks.push({
      id: this.currentId,
      name: name,
      description: description,
      dueDate: dueDate,
      categoria: categoria,
      prioridad: prioridad,
      status: "PENDIENTE",
      subtareas: [],
      subtareasCompletadas: [],
    });
  }

  getTaskById(taskId){
    return this.tasks.find((task) => task.id === taskId);
  }

  filterTasks(filtro){
    if(filtro === "Todas"){
      return this.tasks;
    }

    if (filtro === "Pendientes"){
      return this.tasks.filter((task) => task.status === "PENDIENTE");
    }

    if (filtro === "Completadas"){
      return this.tasks.filter((task) => task.status === "COMPLETADA");
    }
  }


  deleteTask(taskId) {
    const newTaks = [];

    for (let task of this.tasks) {
      if (task.id !== taskId) {
        newTaks.push(task);
      }
    }
    this.tasks = newTaks;
  }

  save() {
    localStorage.setItem("tasks", JSON.stringify(this.tasks))

    const currentId = String(this.currentId);
    localStorage.setItem("currentId", currentId);
  }

  load() {
    const savedTasks = localStorage.getItem("tasks");

    if (savedTasks) {
      this.tasks = JSON.parse(savedTasks);

      for (let task of this.tasks) {
        if (typeof task.description !== "string" || task.description === "undefined") {
          task.description =
            typeof task.descripcion === "string" && task.descripcion !== "undefined"
              ? task.descripcion
              : "";
        }
        if (!task.status) {
          task.status = "PENDIENTE";
        }
        if(!task.subtareas){
          task.subtareas = [];
        }
        const subtareasCompletadas = Array.isArray(task.subtareasCompletadas)
          ? task.subtareasCompletadas
          : [];
        task.subtareasCompletadas = task.subtareas.map((_, index) =>
          Boolean(subtareasCompletadas[index]),
        );
      }

      const savedCurrentId = localStorage.getItem("currentId");
      const maxId = this.tasks.reduce((maxId, task) => {
        return Math.max(maxId, Number(task.id));
      }, 0);

      this.currentId = savedCurrentId
        ? Math.max(Number(savedCurrentId), maxId)
        : maxId;
    }
  }

  //-------------------------------------------------------------------------------------------------
  //TARJETA RESUMEN
  actualizarResumen(){
    const total = this.tasks.length;
    const completadas = this.tasks.filter(
      (task) => task.status === "COMPLETADA"
    ).length;

    const pendientes = this.tasks.filter(
      (task) => task.status === "PENDIENTE"
    ).length;

    const porcentajeCompletadas = total > 0 ? Math.round((completadas / total) * 100) : 0;
    const porcentajePendientes = total > 0 ? Math.round((pendientes / total) * 100) : 0;

    document.querySelector("#totalTareas").textContent = total;
    document.querySelector("#TotalCompletadas").textContent = `${completadas}/${total}`;
    document.querySelector("#totalPendientes").textContent = `${pendientes}/${total}`;
    document.querySelector("#barraCompletadas").style.width = `${porcentajeCompletadas}%`;
    document.querySelector("#barraPendientes").style.width = `${porcentajePendientes}%`;
    document.querySelector("#porcentajeEcito").textContent = `${porcentajeCompletadas}%`;
    document.querySelector("#barraExito").style.width = `${porcentajeCompletadas}%`;

    const mensajeMotivacional = document.querySelector("#mensajeMotivacional");
    if(total === 0){
      mensajeMotivacional.textContent = "Comienza a organizar tus tareas!";
    }else if (porcentajeCompletadas === 100){
      mensajeMotivacional.textContent = "Excelente, Has completado todo!";
    }else if (porcentajeCompletadas >=75){
      mensajeMotivacional.textContent = "Lo estás haciendo genial!";
    }else if (porcentajeCompletadas >= 50) {
      mensajeMotivacional.textContent = "Vas por buen camino!";
    } else {
      mensajeMotivacional.textContent = "Sigue avanzando, tú puedes!"
    }
  }
 //---------------------------------------------------------------------------------------------------
  render(filtro = "Todas", prioridad = "", busqueda="") {
    this.actualizarResumen();
    const listaTareas = document.querySelector(".lista-tareas");

    if (!listaTareas) {
      return;
    }

    listaTareas.innerHTML = "";

    const terminoBusqueda = busqueda.trim().toLowerCase();

    const tareasOrdenadas = this.filterTasks(filtro)
      .filter((task) => !terminoBusqueda || `${task.name} ${task.description}`.toLowerCase().includes(terminoBusqueda))
      .filter((task) => !prioridad || task.prioridad === prioridad)
      .sort((a, b) =>{
        
        if(a.status !== b.status){
          return a.status === "PENDIENTE" ? -1 : 1;
        }

        const ordenPrioridad = {
          alta: 1,
          media: 2,
          baja: 3
        };

        const diferenciaPrioridad = ordenPrioridad[a.prioridad.toLowerCase()] - ordenPrioridad[b.prioridad.toLowerCase()];

        if(diferenciaPrioridad !== 0) {
          return diferenciaPrioridad;
        }

        const fechaA = new Date(a.dueDate);
        const fechaB = new Date(b.dueDate);

      return fechaA - fechaB;
    });

    if (tareasOrdenadas.length === 0) {
      listaTareas.innerHTML = `
        <div class="mensaje-sin-tareas">
          <p>No hay tareas disponibles</p>
        </div>
      `;
    }
      


    for (let task of tareasOrdenadas) {
      const tarjeta = document.createElement("article");

      tarjeta.classList.add("tarjeta-tarea");
      tarjeta.dataset.taskId = task.id;

      tarjeta.innerHTML =
        `<div class="tarea-check">
        <input 
          type="checkbox" 
          class="form-check-input check-completar" 
          id="tarea-${task.id}"
          aria-label="Marcar tarea como completada"
          ${task.status === "COMPLETADA" ? "checked" : ""}
        />
      </div>

      <div class="tarea-contenido">
        <div class="tarea-header-info">
          <h4 class="tarea-nombre">${task.name}</h4>


          <span class="badge badge-estado ${task.status === "COMPLETADA" ? "estado-completada" : "estado-pendiente"}">
            ${task.status === "COMPLETADA" ? "COMPLETADA" : "PENDIENTE"}
          </span>

          <span class="badge badge-categoria">
            ${task.categoria}
          </span>

          <span class="badge badge-prioridad prioridad-${task.prioridad}">
            ${task.prioridad}
          </span>
        </div>

        <p class="tarea-descripcion">
          ${task.description}
        </p>

        <div class="tarea-meta">
          <span class="tarea-fecha">
            <i class="fa-regular fa-calendar"></i>
            ${task.dueDate}
          </span>

          <button 
            type="button" 
            class="btn-subtarea"
          >
            <i class="fa-solid fa-square-plus"></i>
            Agregar subtarea
          </button>
        </div>

        <ul class="lista-subtareas">
          ${(task.subtareas || []).map((subtarea, index) => `
            <li class="subtarea-item gap-2" data-subtarea-index="${index}">
              <input 
                type="checkbox"
                class="form-check-input check-subtarea"
                ${task.subtareasCompletadas[index] ? "checked" : ""}
                aria-label="Marcar subtarea como completada"
              />
              <span class="subtarea-text  ${task.subtareasCompletadas[index] ? "subtarea-completada" : ""}">${subtarea}</span>
              <div class="subtarea-acciones">
                <button type="button" class="btn-editar-subtarea" title="Editar subtarea" aria-label="Editar subtarea">
                  <i class="fa-solid fa-pen"></i>
                </button>
                <button type="button" class="btn-borrar-subtarea" title="Eliminar subtarea" aria-label="Eliminar subtarea">
                  <i class="fa-solid fa-xmark"></i>
                </button>
              </div>
              <div class="aviso-subtareas d-none" role="alert">
                <span>Debes completar todas las subtareas para completar esta tarea</span>
              </div>
            </li>`).join("")}
        </ul>
      </div>

      <div class="tarea-acciones">
        <button 
          type="button" 
          class="btn-accion btn-editar" 
          title="Editar tarea"
        >
          <i class="fa-solid fa-pen"></i>
        </button>

        <button 
          type="button" 
          class="btn-accion btn-borrar delete-button" 
          title="Eliminar tarea"
        >
          <i class="fa-solid fa-trash-can"></i>
        </button>
      </div>`;

      listaTareas.appendChild(tarjeta);
    }
  }
}