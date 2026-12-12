const ediciones = {
    "01": {
        archivo: "revistas/JOMAR-STEM-01.pdf",
        fecha: "Marzo de 2025"
    },
    "02": {
        archivo: "revistas/JOMAR-STEM-02.pdf",
        fecha: "Mayo de 2025"
    },
    "03": {
        archivo: "revistas/JOMAR-STEM-03.pdf",
        fecha: "Octubre de 2025"
    },
    "04": {
        archivo: "revistas/JOMAR-STEM-04.pdf",
        fecha: "Enero de 2026"
    }
};


const parametros = new URLSearchParams(
    window.location.search
);

const numero = (
    parametros.get("edicion") || "01"
).trim().padStart(2, "0");

const edicion = ediciones[numero];

console.log("Edición solicitada:", numero);
console.log("Datos de la edición:", edicion);


let libro;
let totalPaginas = 0;
let zoom = 1;
let anchoPagina = 420;
let altoPagina = 594;

const estado = document.getElementById("estado");
const contenedor = document.getElementById(
    "contenedor-revista"
);

const elementoLibro = document.getElementById("libro");

// CARGAR REVISTA

async function cargarRevista() {

    try {

        if (!edicion) {
            throw new Error("Edición no disponible.");
        }

        document.getElementById(
            "titulo-revista"
        ).textContent = "JOMAR STEM+ | Edición N.º " + numero;

        document.getElementById(
            "fecha-revista"
        ).textContent = edicion.fecha;

        document.getElementById(
            "descargar"
        ).href = edicion.archivo;

        pdfjsLib.GlobalWorkerOptions.workerSrc =
            "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

        const pdf = await pdfjsLib.getDocument({
            url: edicion.archivo,
            isEvalSupported: false
        }).promise;

        totalPaginas = pdf.numPages;

        const primeraPagina = await pdf.getPage(1);

        const dimensiones = primeraPagina.getViewport({
            scale: 1
        });

        altoPagina = Math.round(
            anchoPagina * dimensiones.height /
            dimensiones.width
        );

        const paginas = [];

        // CONVERTIR PDF EN IMAGENES

        for (let i = 1; i <= totalPaginas; i++) {

            estado.textContent =
                "Preparando página " + i +
                " de " + totalPaginas + "...";

            const pagina = await pdf.getPage(i);

            const vistaOriginal = pagina.getViewport({
                scale: 1
            });

            const vista = pagina.getViewport({
                scale: 1200 / vistaOriginal.width
            });

            const canvas = document.createElement("canvas");

            canvas.width = Math.ceil(vista.width);
            canvas.height = Math.ceil(vista.height);

            await pagina.render({
                canvasContext: canvas.getContext("2d"),
                viewport: vista
            }).promise;

            const imagen = document.createElement("img");

            imagen.src = canvas.toDataURL(
                "image/jpeg", 0.92
            );

            imagen.alt = "Página " + i;

            const hoja = document.createElement("div");

            hoja.className = "pagina";
            hoja.appendChild(imagen);

            paginas.push(hoja);

            canvas.width = 0;
            canvas.height = 0;

            pagina.cleanup();
        }

        estado.style.display = "none";

        // CREAR EFECTO FLIPBOOK

        libro = new St.PageFlip(elementoLibro, {

            width: anchoPagina,
            height: altoPagina,

            size: "stretch",

            minWidth: 140,
            maxWidth: 900,

            minHeight: 200,
            maxHeight: 1300,

            maxShadowOpacity: 0.5,

            showCover: true,
            mobileScrollSupport: false,
            usePortrait: true,
            flippingTime: 850,
            drawShadow: true,
            autoSize: true
        });

        libro.on("flip", actualizarContador);
        libro.on("changeOrientation", actualizarContador);

        paginas.forEach(pagina => {
            elementoLibro.appendChild(pagina);
        });

        libro.loadFromHTML(paginas);

        actualizarContador();

    } catch (error) {

        estado.style.display = "block";

        estado.textContent =
            "No se pudo cargar la revista. " +
            error.message;

        console.error(error);
    }
}

// CONTADOR DE PAGINAS

function actualizarContador() {

    if (!libro) return;

    const actual = libro.getCurrentPageIndex() + 1;

    let texto = actual + " / " + totalPaginas;

    if (
        libro.getOrientation() === "landscape" &&
        actual > 1 &&
        actual < totalPaginas
    ) {
        texto = actual + "–" +
            Math.min(actual + 1, totalPaginas) +
            " / " + totalPaginas;
    }

    document.getElementById(
        "contador-paginas"
    ).textContent = texto;
}

// NAVEGACION

function anterior() {
    if (libro) libro.flipPrev();
}

function siguiente() {
    if (libro) libro.flipNext();
}

document.getElementById("anterior").onclick = anterior;

document.getElementById("siguiente").onclick = siguiente;

document.getElementById(
    "anterior-lateral"
).onclick = anterior;

document.getElementById(
    "siguiente-lateral"
).onclick = siguiente;

document.getElementById("primera").onclick = () => {

    if (libro) libro.turnToPage(0);
};

document.getElementById("ultima").onclick = () => {

    if (libro) {
        libro.turnToPage(totalPaginas - 1);
    }
};

// CONTROL DEL ZOOM

function aplicarZoom() {

    elementoLibro.style.zoom = zoom;

    document.getElementById(
        "nivel-zoom"
    ).textContent = Math.round(zoom * 100) + "%";
}

document.getElementById("zoom-mas").onclick = () => {

    zoom = Math.min(2.5, zoom + 0.25);
    aplicarZoom();
};

document.getElementById("zoom-menos").onclick = () => {

    zoom = Math.max(0.5, zoom - 0.25);
    aplicarZoom();
};

document.getElementById("restablecer").onclick = () => {

    zoom = 1;
    aplicarZoom();
};

// PANTALLA COMPLETA

document.getElementById(
    "pantalla-completa"
).onclick = async () => {

    try {

        if (!document.fullscreenElement) {

            await document.documentElement.requestFullscreen();

        } else {

            await document.exitFullscreen();
        }

    } catch (error) {

        alert(
            "La pantalla completa no está disponible " +
            "en este navegador."
        );
    }
};

// NAVEGACION CON EL TECLADO

document.addEventListener("keydown", evento => {

    if (evento.key === "ArrowRight") {
        siguiente();
    }

    if (evento.key === "ArrowLeft") {
        anterior();
    }
});

// INICIAR LECTOR

cargarRevista();
