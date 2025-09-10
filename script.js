const formCarga = document.getElementById('formCarga');
const formMotorista = document.getElementById('formMotorista');
const cargasContainer = document.getElementById('cargasContainer');
const filtroTipo = document.getElementById('filtroTipo');

let map = L.map('map').setView([-23.55052, -46.633308], 4);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap contributors' }).addTo(map);

let markers = [];
let cargas = JSON.parse(localStorage.getItem('cargas')) || [];

const coresPorTipo = {
    "Frigorificada": "blue",
    "Seca": "green",
    "Perigosa": "red",
    "Outros": "orange"
};

function salvarCargas() {
    localStorage.setItem('cargas', JSON.stringify(cargas));
}

function atualizarLista(filtro = "") {
    cargasContainer.innerHTML = "";
    filtroTipo.innerHTML = `<option value="">Todas</option>`;
    cargas.forEach(c => {
        if(!filtroTipo.querySelector(`option[value="${c.tipo}"]`)) {
            const option = document.createElement('option');
            option.value = c.tipo;
            option.textContent = c.tipo;
            filtroTipo.appendChild(option);
        }

        if(filtro && c.tipo !== filtro) return;

        const div = document.createElement('div');
        div.classList.add('carga');
        div.innerHTML = `
            <strong>Origem:</strong> ${c.origem} <br>
            <strong>Destino:</strong> ${c.destino} <br>
            <strong>Tipo:</strong> ${c.tipo} <br>
            <strong>Peso:</strong> ${c.peso} kg <br>
            <strong>Localização:</strong> ${c.lat}, ${c.lon}
        `;
        cargasContainer.appendChild(div);
    });
}

function atualizarMapa() {
    markers.forEach(m => map.removeLayer(m));
    markers = [];
    cargas.forEach(c => {
        const color = coresPorTipo[c.tipo] || "purple";
        const marker = L.circleMarker([c.lat, c.lon], { color, radius: 8 })
            .bindPopup(`<b>${c.tipo}</b><br>${c.origem} → ${c.destino}<br>Peso: ${c.peso} kg`)
            .addTo(map);
        markers.push(marker);
    });
}

function adicionarCarga(carga) {
    cargas.push(carga);
    salvarCargas();
    atualizarLista(filtroTipo.value);
    atualizarMapa();
}

// Inicializar lista e mapa
atualizarLista();
atualizarMapa();

formCarga.addEventListener('submit', function(e) {
    e.preventDefault();
    const [origem, destino, tipo, peso, lat, lon] = e.target.elements;
    adicionarCarga({
        origem: origem.value,
        destino: destino.value,
        tipo: tipo.value,
        peso: peso.value,
        lat: parseFloat(lat.value),
        lon: parseFloat(lon.value)
    });
    formCarga.reset();
});

formMotorista.addEventListener('submit', function(e) {
    e.preventDefault();
    alert('Motorista cadastrado com sucesso!');
    formMotorista.reset();
});

filtroTipo.addEventListener('change', function() {
    atualizarLista(filtroTipo.value);
    atualizarMapa();
});