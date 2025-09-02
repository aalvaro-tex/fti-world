// ARRAY CON EL ID DE LAS ATRACCIONES MARCADAS COMO FAVORITAS POR EL USUARIO

miStorage = window.localStorage;

let usuario = {
    login: "",
    pass : "",
    favs : []
}


// DEVUELVE UN NODE-LIST CON TODAS LAS ÁREAS TEMÁTICAS

async function loadDataXMLv2() {
    const url = 'assets/data/ej2.xml';
    const response = await fetch(url)
        .then(response => response.text())
        .then(data => {
            let parser = new DOMParser();
            let xml = parser.parseFromString(data, 'application/xml');
            let area_data = xml.querySelectorAll('area_tematica');
            return area_data;
        })
        .catch(error => console.log('Error:', error));
    return response;
}

// DEVUELVE UN ÁREA DADO SU PREFIJO

async function getArea(areaToSearch) {
    const response = await loadDataXMLv2().
        then(function (result) {
            area = Array.from(result).find(function (node) {
                return node.querySelector('prefijo').textContent === areaToSearch;
            });
            return area;
        });
    return response;
}

// DEVUELVE UN ARRAY CON TODAS LAS ATRACCIONES

async function getAttractionsArray() {
    const response = await loadDataXMLv2().
        then(function (result) {
            let atracciones = [];
            for (let i = 0; i < result.length; i++) {
                let atraccionesArea = result[i].querySelectorAll('atraccion');
                for (a of atraccionesArea) {
                    atracciones.push(a);
                }
            }
            return atracciones;
        });
    return response;
}

// DEVUELVE EL TIEMPO DE ESPERA DE TODAS LAS ATRACCIONES

async function getWaitingTimes() {
    const response = await fetch('assets/data/ej3.json');
    const waitingTimes = await response.json();
    return waitingTimes;
}

// DEVUELVE LOS ESPECTÁCULOS DEL DÍA 


async function loadShows() {
    let apiUrl = 'https://samuelencinas.dev/shows_parque/P18';
    const response = await fetch(apiUrl);
    const shows = await response.json();
    return shows['shows'];
}

// DEVUELVE EL ID DE UNA ATRACCIÓN DADO SU NOMBRE COMERCIAL
// Para saber luego el tiempo de espera

async function getAttractionId(name) {
    const response = await loadDataXMLv2().
        then(function (result) {
            for (let i = 0; i < result.length; i++) {
                let atracciones = result[i].querySelectorAll('atraccion');
                for (a of atracciones) {
                    if (a.querySelector('nombre_comercial').textContent === name) {
                        return a.querySelector('ID').textContent;
                    }
                }
            }
        });
    return response;
}

// CARGA LAS ATRACCIONES EN LAS PÁGINAS NECESARIAS

function loadAttractions() {
    loadDataXMLv2().then(function (result) {

        const ul = document.getElementById('dropdown-select-attraction-info');
        const ul2 = document.getElementById('dropdown-select-attraction-time');
        for (let i = 0; i < result.length; i++) {
            let atracciones = result[i].querySelectorAll('atraccion');
            atracciones.forEach(atraccion => {
                li1 = document.createElement('option');
                li1.innerHTML = atraccion.querySelector('nombre_comercial').textContent;
                ul.appendChild(li1);
                ul2.appendChild(li1.cloneNode(true));
            });
        };
    });
}

// CARGA LAS ATRACCIONES EN LA PÁGINA DEL PARQUE EN DIRECTO

function loadAttractionsLive() {
    getAttractionsArray().then(function (result2) {
        const ul = document.getElementById('show-live-attractions');
        for (a of result2) {
            let timeSpan = document.createElement('span');
            getWaitingTime(a.querySelector('nombre_comercial').textContent).then(result => {
                if (result === 'En obras') {
                    timeSpan.className = 'badge text-bg-warning rounded-pill';
                    timeSpan.innerHTML = "En obras";
                } else if (result === 'Cerrada') {
                    timeSpan.className = "badge text-bg-danger rounded-pill";
                    timeSpan.innerHTML = "Cerrada";
                } else if (result.length > 1) {
                    timeSpan.className = "badge text-bg-primary rounded-pill";
                    timeSpan.innerHTML = result[0] + " min / " + result[1] + " min";
                } else {
                    timeSpan.className = "badge text-bg-primary rounded-pill";
                    timeSpan.innerHTML = result + " min";
                }
            });
            li = document.createElement('li');
            li.classList.add('list-group-item', 'd-flex', 'justify-content-between', 'align-items-center');
            li.innerHTML = a.querySelector('nombre_comercial').textContent;
            li.appendChild(timeSpan);
            ul.appendChild(li)
        }
    });
}

function loadShowsLive() {
    loadShows().then(function (result) {
        console.log(result);
        shows = result[0];
        keys = Object.keys(shows);
        const ul = document.getElementById('show-live-shows');
        ul.innerHTML = '';
        for (k of keys) {
            if (!!shows[k][0]) {
                tiempos = [];
                for (t of shows[k][0].hours) {
                    tiempos.push(t);
                }
                let timeSpan = document.createElement('span');
                timeSpan.className = "badge text-bg-info rounded-pill";
                // tiempos.sort((a,b) => a-b);
                li = document.createElement('li');
                li.classList.add('list-group-item', 'd-flex', 'justify-content-between', 'align-items-center');
                if (tiempos.length === 0) { } else {
                    timeSpan.innerHTML = tiempos.join(', ');
                    console.log(timeSpan);
                    li.innerHTML = shows[k][0].name;
                    li.appendChild(timeSpan);
                    ul.appendChild(li);
                }

            }
        }


    });
}

// CARGA LAS ATRACCIONES EN LA PÁGINA DE 'MI PARQUE'

function loadAttractionsMyPage() {
    getAttractionsArray().then(function (result) {
        const display = document.getElementById('contains-attractions-dragdrop');
        for (a of result) {
            li = document.createElement('div');
            li.classList = "div-contains-attraction-drag";
            li.setAttribute('draggable', 'true');
            li.setAttribute('ondragstart', 'drag(event)');
            li.id = "id-drag" + a.querySelector('nombre_comercial').textContent;
            li.innerHTML = a.querySelector('nombre_comercial').textContent;

        }
    });
}


// DEVUELVE EL TIEMPO DE ESPERA DE UNA ATRACCION DADO SU NOMBRE COMERCIAL

async function getWaitingTime(name) {
    const response = await getAttractionId(name).
        then(function (result) {
            response2 = getWaitingTimes().then(function (result2) {
                return result2[result];
            });
            return response2;
        });
    return response;
}

// MUESTRA UNA ALERTA CON EL TIEMPO DE ESPERA DE LA ATRACCION SELECIONADA EN EL DESPLEGABLE DE LA PÁGINA DE INICIO

function onClickWaitingTime() {
    var selectedText = $('#dropdown-select-attraction-time').find("option:selected").text();
    getWaitingTime(selectedText).then(result => {
        document.getElementById('modal-showWaitingTime').querySelector('h5').innerHTML = "El parque informa...";
        if (result === 'En obras') {
            document.getElementById('modal-showWaitingTime').querySelector('p').innerHTML = "Lo sentimos, la atracción se encuentra en obras.";
            $('#modal-showWaitingTime').modal('show');
        } else if (result === 'Cerrada') {
            document.getElementById('modal-showWaitingTime').querySelector('p').innerHTML = "Lo sentimos, la atracción está cerrada.";
            $('#modal-showWaitingTime').modal('show');
        } else if (result.length > 1) {
            text = "El tiempo de espera de " + selectedText + " es de " + result[0] + " minutos sin acceso Express y de " + result[1] + " minutos con acceso Express.";
            document.getElementById('modal-showWaitingTime').querySelector('p').innerHTML = text;
            $('#modal-showWaitingTime').modal('show');
        } else {
            text = "El tiempo de espera de " + selectedText + " es de " + result + " minutos.";
            document.getElementById('modal-showWaitingTime').querySelector('p').innerHTML = text;
            $('#modal-showWaitingTime').modal('show');
        };
    });
}

// MUESTRA LA INFORMACIÓN DE LA ATRACCIÓN SELECCIONADA

function onClickInfoAttraction() {
    var selectedText = $('#dropdown-select-attraction-info').find("option:selected").text();
    getAttractionInfo(selectedText).then(result => {

        let nombre = result.querySelector('nombre_comercial').textContent;
        document.getElementById('attraction-name').innerHTML = nombre;
        document.getElementById('attraction-image').src = this.getImageGivenName(nombre);
        let estado = result.querySelector('estado_actividad').textContent;
        let badge = document.getElementById('badge-attraction-status');
        switch (estado) {
            case "Operativa":
                badge.className = 'badge text-bg-success';
                break;
            case "En obras":
                badge.className = 'badge text-bg-warning';
                break;
            case "Cerrada":
                badge.className = 'badge text-bg-danger';
                break;
        }
        badge.innerHTML = estado;
        let altura_max = result.querySelector('altura_max').textContent;
        let altura_min = result.querySelector('altura_min').textContent;
        document.getElementById('display-height').innerHTML = altura_min + " metros - " + altura_max + " metros";
        let nivel_intensidad = result.querySelector('nivel_intensidad').textContent;
        let intensityDisplay = document.getElementById('display-intensity');
        switch (nivel_intensidad) {
            case "Suave":
                intensityDisplay.className = 'progress-bar bg-success';
                intensityDisplay.style.width = "25%";
                intensityDisplay.innerHTML = "Suave";
                break;
            case "Moderado":
                intensityDisplay.className = 'progress-bar bg-warning';
                intensityDisplay.style.width = "60%";
                intensityDisplay.style.color = "black";
                intensityDisplay.innerHTML = "Moderado";
                break;
            case "Intenso":
                intensityDisplay.className = 'progress-bar bg-danger';
                intensityDisplay.style.width = "90%";
                intensityDisplay.innerHTML = "Intenso";
                break;
        }
        let express = result.querySelector('acceso_express').textContent;
        document.getElementById('display-express').innerHTML = express;
        $('#modal-showAttractionInfo').modal('show');
    });
}

// MUESTRA LOS ESPECTÁCULOS DEL DÍA

function onClickTodaysShows() {

    loadShows().then(function (result) {
        shows = result[0];
        keys = Object.keys(shows);
        const ul = document.getElementById('list-today-shows');
        ul.innerHTML = '';
        date = document.getElementById('todays-date');
        date.innerHTML = moment().format('LL');
        for (k of keys) {
            if (!!shows[k][0]) {
                tiempos = [];
                for (t of shows[k][0].hours) {
                    console.log(t);
                    tiempos.push(t);
                }
                // tiempos = tiempos.sort();
                li = document.createElement('li');
                li.classList.add('list-group-item', 'd-flex', 'justify-content-between', 'align-items-center');
                if (tiempos.length === 0) { } else {
                    li.innerHTML = shows[k][0].name + " - " + tiempos.join(', ');
                }
                ul.appendChild(li);
            }
        }
    });
    $('#modal-showTodaysShows').modal('show');
}

// CARGA EN CADA ÁREA TEMÁTICA SUS ATRACCIONES + TIEMPOS DE ESPERA

function loadAttractionsByArea(area) {
    getArea(area).then(function (result) {
        const ul = document.getElementById('list-group-plazaMayor');
        let atracciones = result.querySelectorAll('atraccion');
        let i = 1;
        for (a of atracciones) {
            let timeSpan = document.createElement('span');
            getWaitingTime(a.querySelector('nombre_comercial').textContent).then(result => {
                if (result === 'En obras') {
                    timeSpan.className = 'badge text-bg-warning rounded-pill';
                    timeSpan.innerHTML = "En obras";
                } else if (result === 'Cerrada') {
                    timeSpan.className = "badge text-bg-danger rounded-pill";
                    timeSpan.innerHTML = "Cerrada";
                } else if (result.length > 1) {
                    timeSpan.className = "badge text-bg-primary rounded-pill";
                    timeSpan.innerHTML = result[0] + " min / " + result[1] + " min";
                } else {
                    timeSpan.className = "badge text-bg-primary rounded-pill";
                    timeSpan.innerHTML = result + " min";
                }
            });
            li = document.createElement('li');
            li.classList.add('list-group-item', 'd-flex', 'justify-content-between', 'align-items-center');
            li.innerHTML = i + ". " + a.querySelector('nombre_comercial').textContent;
            li.appendChild(timeSpan);
            ul.appendChild(li);
            i++;
        }
    });
}

// DEVUELVE LA INFORMACIÓN DE UNA ATRACCIÓN DADO SU NOMBRE COMERCIAL

async function getAttractionInfo(name) {
    response = await loadDataXMLv2().then(function (result) {
        for (let i = 0; i < result.length; i++) {
            let atracciones = result[i].querySelectorAll('atraccion');
            for (a of atracciones) {
                if (a.querySelector('nombre_comercial').textContent === name) {
                    return a;
                }
            }
        }
    });
    return response;
}

// DEVUELVE LA IMAGEN DE LA ATRACCIÓN DADO SU NOMBRE

function getImageGivenName(name) {
    switch (name) {
        case 'Carrusel':
            return `assets/images/carrousel.jpg`;
        case 'Motospeed':
            return `assets/images/motospeed.jpg`;
        case 'Caída libre':
            return `assets/images/caida-libre.jpg`;
        case 'Saloon':
            return `assets/images/saloon.jpg`;
        case 'Iron Cowboy':
            return `assets/images/iron-cowboy.jpg`;
        case 'Rápidos de Río Grande':
            return `assets/images/rapidos.jpg`;
        case 'Barco Pirata':
            return `assets/images/barco-pirata.jpg`;
        case 'Minibarco':
            return `assets/images/minibarco.jpg`;
        case 'El Kraken':
            return `assets/images/kraken.jpg`;
        case 'Siete Mares':
            return `assets/images/siete-mares.jpg`;
        case 'Pequecoaster':
            return `assets/images/pequecoaster.jpg`;
        case 'Nave Alocada':
            return `assets/images/nave-alocada.jpg`;
        case 'AquaUFO':
            return `assets/images/aqua-ufo.jpg`;
    }

}

// LOADER

function showLoader() {
    setTimeout(() => {
        document.getElementById('loader-livepark').style.display = 'none';
    }, 2000);
}


function hideDeleteButton() {
    borrar = document.getElementById('admin-button');
    borrar.style.display = 'none';
}

// GESTIONAR LOGIN

function userLogin() {
  
    display = document.getElementById('div-contains-favs');
    display.style.display = 'none';
    console.log(miStorage);

    let user = document.getElementById('input-nombre-usuario').value;
    let pass = document.getElementById('input-contraseña').value;
    if (user === '') {
        alert('Introduce un nombre de usuario');
    } else {
        if (checkUser(user)) {
            // el usuario existe, comprobar contraseña
            if (checkPassword(user, pass)) {
                // contraseña correcta
                // muestro los datos de las atracciones 
                // alert('Bienvenido ' + user);
                usuario = JSON.parse(miStorage.getItem(user));
                display.style.display = 'block';
                document.getElementById('list-group-favs').innerHTML = '';
                // document.getElementById('input-nombre-usuario').value = '';
                document.getElementById('input-contraseña').value = '';
                // muestro todas las atracciones
                getAttractionsArray().then(function (result) {
                    for (a of result) {
                        let list = document.getElementById('list-group-favs');
                        let li = document.createElement('li');
                        let i = document.createElement('i');
                        li.className = 'list-group-item';
                        let label = document.createElement('label');
                        label.innerHTML = a.querySelector('nombre_comercial').textContent;
                        label.style.marginLeft = '10px';
                        if(usuario.favs.includes(a.querySelector('nombre_comercial').textContent)){
                            i.innerHTML = '<i class="fa fa-star right" aria-hidden="true" style="color:#e6a009" ></i>';
    
                        } else{
                            i.innerHTML = '<i class="fa fa-star-o right" aria-hidden="true" style="color:#e6a009"></i>';
                        }
                        i.setAttribute('onclick', 'addFav(this)');
                        li.appendChild(i);
                        li.appendChild(label);
                        list.appendChild(li);
                    }
                });
            } else {
                // usuario existe pero contraseña incorrecta
                alert('Contraseña incorrecta');
            }

        } else {
            // usuario no existe
            $('#modal-crear-usuario').modal('show');
        }
    }
}

function addFav(element) {
    let user = document.getElementById('input-nombre-usuario').value;
    console.log(user);
    let fav = element.nextSibling.innerHTML;
    if(usuario.favs.includes(fav)){
        // elimino el favorito
        element.innerHTML = '<i class="fa fa-star-o right" aria-hidden="true" style="color:#e6a009"></i>';
        usuario.favs = usuario.favs.filter(f => f !== fav);
    }
    else{
        // añado el favorito
        element.innerHTML = '<i class="fa fa-star right" aria-hidden="true" style="color:#e6a009"></i>';
        usuario.favs.push(fav);
    }
    console.log(user);
    miStorage.setItem(user, JSON.stringify(usuario));
    console.log(miStorage.getItem(user));
}

// determina si el usuario existe en el local storage

function checkUser(user) {
   keys = Object.keys(miStorage);
   if(user === "admin") {
    borrar = document.getElementById('admin-button');
    borrar.style.display = 'block';
   }
   return keys.find(k => k === user);
}

// una vez el usuario existe, determina si su contraseña es correcta

function checkPassword(user, pass) {
    usuario = JSON.parse(miStorage.getItem(user));
    console.log(usuario.pass, pass)
    if(usuario.pass === pass){
        return true;
    } 
}


async function newPassword() {
    const usuario = {
        login: "",
        pass : "",
        favs : []
    }
    let aux = document.getElementById('input-nueva-contraseña-modal').value;
    if (isSecurePassword(aux)) {
        // guardamos el usuario en el fichero users.json    
        let user = document.getElementById('input-nombre-usuario').value;
        usuario.login = user;
        usuario.pass = aux;
        miStorage.setItem(user, JSON.stringify(usuario));
        console.log(miStorage);
        $('#modal-crear-usuario').modal('hide');
    } else {
        alert('La contraseña debe tener al menos 6 caracteres, una mayúscula, una minúscula y un número');
    }
}

function isSecurePassword(password) {
    let regex = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{6,20}$/; // una mayuscula, una minuscula, un numero, entre 6 y 20 caracteres
    return regex.test(password);
}

// GESTIONAR FORMULARIO


function onClickSubmit() {

    let usuario = document.getElementById('input-usuario-correo').value;
    let dominio = document.getElementById('input-dominio-correo').value;
    let correo = usuario + '@' + dominio;
    let nombre = document.getElementById('input-usuario-nombre').value;
    let mensaje = document.getElementById('floatingTextarea-cuerpo').value;
    if (validarCorreo(usuario, dominio) && validarNombre(nombre) && validarMensaje(mensaje)) {

        const datosFormulario = {
            "correo": correo,
            "nombre": nombre,
            "mensaje": mensaje
        };

        const options = {
            method: 'POST',
            body: JSON.stringify(datosFormulario)
        };

        fetch('https://samuelencinas.dev/sugerencias_parque', options).then(res => {
            res.json().then(data => {
                // Respuesta!
                console.log(data);
                if(data.status === 'Mensaje recibido con éxito'){
                    let status = document.getElementById('modal-status-info');
                    status.innerHTML = 'Mensaje enviado con éxito';
                    $('#modal-status').modal('show');
                }
                else{
                    let status = document.getElementById('modal-status-info');
                    status.innerHTML = 'Error al enviar el mensaje';
                    $('#modal-status').modal('show');
                }
            })
        });

        llamarAPI();
    }
    else {
        alert('Completa todos los campos correctamente');
    }

}

async function llamarAPI() {
    try {
        const res = fetch("https://samuelencinas.dev/shows_parque/P18");
        const data = await res.json();
        console.log(data);
    } catch (e) {
        console.log("Error" + e);
    }

}


function validarCorreo(usuario, dominio) {
    let regex_usuario = /^[^\.\s][\w\-]/;
    let regex_dominio = /[a-zA-Z0-9.-]+\.([a-zA-Z]{2,4})+$/;
    if (regex_usuario.test(usuario) && regex_dominio.test(dominio)) {
        return true;
    } else {
        return false;
    }
}

function validarNombre(nombre) {
    let regex_nombre = /[A-Za-z]+/;
    return regex_nombre.test(nombre);
}

function validarMensaje(mensaje) {
    let regex_mensaje = /[A-Za-z]+/;
    return regex_mensaje.test(mensaje);
}


// GESTIONA LAS TARJETAS DE LAS ÁREAS TEMÁTICAS

async function loadAreaNames() {
    const response = await loadDataXMLv2().
        then(function (result) {
            let dropdown = document.getElementById('dropdown-select-area');
            for (let i = 0; i < result.length; i++) {
                opt = document.createElement('option');
                opt.innerHTML = result[i].querySelector('nombre').textContent;
                dropdown.appendChild(opt);
            }

        });

}

function onFilterByArea() {
    getLogoArea();
    area = document.getElementById('dropdown-select-area').value;
    visibles = document.getElementsByClassName('col');
    for (v of visibles) {
        v.style.display = 'block';
    }
        switch (area) {
            case "Plaza Mayor":
                hide("Calle Futura");
                hide("Territorio Pirata");
                hide("Cool Children Land");
                hide("The Far West");
                break;
            case "Calle Futura":
                hide("Plaza Mayor");
                hide("Territorio Pirata");
                hide("Cool Children Land");
                hide("The Far West");
                break;
            case "Territorio Pirata":
                hide("Calle Futura");
                hide("Plaza Mayor");
                hide("Cool Children Land");
                hide("The Far West");
                break;
            case "Cool Children Land":
                hide("Calle Futura");
                hide("Territorio Pirata");
                hide("Plaza Mayor");
                hide("The Far West");
                break;
            case "The Far West":
                hide("Calle Futura");
                hide("Territorio Pirata");
                hide("Cool Children Land");
                hide("Plaza Mayor");
                break;

    }
}


function hide(area){
    visibles = document.getElementsByClassName('col');
    for (v of visibles) {
        
        if (v.childNodes[1].childNodes[3].children[8].children[0].childNodes[0].nodeValue === area) {
            v.style.display = 'none';
        } 
}
}

function showFavModal(){
    $('#modal-log-favs').modal('show');
}

function showFavs(){
    $('#modal-log-favs').modal('hide');
    nombre = document.getElementById('login-favs-input').value;
    console.log(this.nombre);
    usuario = JSON.parse(miStorage.getItem(nombre));
    console.log(usuario);
    visibles = document.getElementsByClassName('col');
    for (v of visibles){
        nombre = v.querySelector('h5').textContent;
        if(!usuario.favs.includes(nombre)) {
            v.style.display = 'none';
        }
    }
}

function hideByName(name){
    visibles = document.getElementsByClassName('col');
    for (v of visibles) {
        nombre = v.querySelector('h5').textContent;
        if (nombre === name) {
            v.style.display = 'none';
        }
    }
}

function getLogoArea(){
    let area = document.getElementById('dropdown-select-area').value;
    console.log(area);
    let logo = document.getElementById('show-logo-area');
    console.log(area);
    switch(area){
        case "Todas":
            logo.src = " ";
            break;
        case "Área":
            logo.src = " ";
            break;
        case "Plaza Mayor":
            logo.src = "assets/images/plaza-mayor-logo.png";
            break;
        case "Calle Futura":
            logo.src = "assets/images/calle-futura-logo.png";
            break;
        case "Territorio Pirata":
            logo.src = "assets/images/territorio-pirata-logo.png";
            break;
        case "Cool Children Land":
            logo.src = "assets/images/cool-children-land-logo.png";
            break;
        case "The Far West":
            logo.src = "assets/images/the-far-west-logo.png";
            break;
    }
}

// BORRA EL ALMACENAMIENTO LOCAL

function deleteStorage() {
    localStorage.clear();
    location.reload();
    alert('Datos eliminados');
}

function showUsuario(){
    console.log(usuario);
}