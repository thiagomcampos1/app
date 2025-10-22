document.addEventListener('DOMContentLoaded', () => {
    
    // Elementos da Página
    const photoGallery = document.getElementById('photoGallery');
    let vehicleId = null;

    // 1. PEGAR O ID DO VEÍCULO DA URL
    const params = new URLSearchParams(window.location.search);
    vehicleId = params.get('id');

    if (!vehicleId) {
        alert("ID do veículo não encontrado!");
        window.location.href = 'index.html';
        return;
    }

    // 2. FUNÇÃO PARA CARREGAR OS DETALHES
    function loadVehicleDetails() {
        db.collection('vehicles').doc(vehicleId).get()
            .then((doc) => {
                if (doc.exists) {
                    const vehicleData = doc.data(); 
                    document.getElementById('placa').textContent = vehicleData.placa;
                    document.getElementById('modelo').textContent = vehicleData.modelo;
                    document.getElementById('ano').textContent = vehicleData.ano;
                    document.getElementById('chassi').textContent = vehicleData.chassi;
                    document.getElementById('renavam').textContent = vehicleData.renavam;
                    document.getElementById('cor').textContent = vehicleData.cor;
                    document.getElementById('km').textContent = vehicleData.km;
                } else {
                    alert("Veículo não encontrado.");
                }
            });
    }

    // 3. FUNÇÃO PARA CARREGAR AS FOTOS
    function loadVehiclePhotos() {
        db.collection('vehicles').doc(vehicleId).collection('photos')
          .orderBy('uploadedAt', 'desc')
          .onSnapshot((snapshot) => {
            if (snapshot.empty) {
                photoGallery.innerHTML = '<p class="text-gray-500 col-span-2">Nenhuma foto adicionada.</p>';
                return;
            }
            photoGallery.innerHTML = ''; 
            snapshot.forEach((doc) => {
                const photo = doc.data();
                const imgEl = document.createElement('img');
                imgEl.src = photo.imageData; 
                imgEl.className = "w-full h-32 object-cover rounded-lg shadow-md";
                photoGallery.appendChild(imgEl);
            });
          });
    }

    // 4. LÓGICA DE AUTENTICAÇÃO
    auth.onAuthStateChanged((user) => {
        if (user) {
            // Usuário está logado, carrega tudo
            loadVehicleDetails();
            loadVehiclePhotos();
        } else {
            // Proteção: chuta para o login se não estiver logado
            window.location.href = 'login.html';
        }
    });
});