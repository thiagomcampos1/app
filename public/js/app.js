document.addEventListener('DOMContentLoaded', () => {
    // Referências dos Elementos
    const userNameEl = document.getElementById('userName');
    const logoutButton = document.getElementById('logoutButton');
    const addLaudoButton = document.getElementById('addLaudoButton');
    const laudosListEl = document.getElementById('laudosList');
    const searchBar = document.getElementById('searchBar'); 

    let allVehicles = []; // Array para guardar TODOS os veículos
    let currentUser = null;

    function renderVehicles() {
        const searchText = searchBar.value.toLowerCase();

        // 1. Filtra a lista principal
        const filteredVehicles = allVehicles.filter(vehicle => {
            return vehicle.placa.toLowerCase().includes(searchText) ||
                   vehicle.modelo.toLowerCase().includes(searchText);
        });

        // 2. Limpa a lista atual
        laudosListEl.innerHTML = '';

        // 3. Verifica se algo foi encontrado
        if (filteredVehicles.length === 0) {
            if (searchText) {
                laudosListEl.innerHTML = `<div class="p-4 bg-white rounded-lg shadow-md text-center text-gray-500">Nenhum veículo encontrado para "${searchText}".</div>`;
            } else {
                laudosListEl.innerHTML = `<div class="p-4 bg-white rounded-lg shadow-md text-center text-gray-500">Nenhum laudo cadastrado. Clique no '+' para adicionar.</div>`;
            }
            return;
        }

        // 4. Renderiza os itens filtrados
        filteredVehicles.forEach(vehicle => {
            const card = document.createElement('div');
            card.className = 'p-4 bg-white rounded-lg shadow-md';
            card.innerHTML = `
                <div class="flex justify-between items-center">
                    <div>
                        <h3 class="text-lg font-bold text-blue-600">${vehicle.placa}</h3>
                        <p class="text-gray-700">${vehicle.modelo} - ${vehicle.ano}</p>
                        <p class="text-sm text-gray-500">Cor: ${vehicle.cor}</p>
                    </div>
                    <a href="vehicle-details.html?id=${vehicle.id}" class="details-button text-blue-500 font-medium">
                        Ver &gt;
                    </a>
                </div>
            `;
            laudosListEl.appendChild(card);
        });
    }

    function setupVehicleListener(userId) {
        db.collection('vehicles')
          .where('created_by', '==', userId)
          .orderBy('created_at', 'desc')
          .onSnapshot((snapshot) => { // onSnapshot atualiza em tempo real
            
            // Atualiza a nossa lista principal com os dados do Firebase
            allVehicles = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            
            // Re-renderiza a lista (que será filtrada)
            renderVehicles();
          });
    }
    
    searchBar.addEventListener('input', () => {
        // ...chama a função 'renderVehicles' para refiltrar e redesenhar.
        renderVehicles();
    });

    auth.onAuthStateChanged((user) => {
        if (user) {
            currentUser = user;
            
            // Busca o nome do usuário
            db.collection('users').doc(user.uid).get().then((doc) => {
                if (doc.exists) {
                    userNameEl.textContent = doc.data().name;
                } else {
                    userNameEl.textContent = user.email;
                }
            });

            // Inicia o "ouvinte" de veículos
            setupVehicleListener(user.uid);

            // Adiciona evento ao botão de Logout
            logoutButton.addEventListener('click', () => {
                auth.signOut().then(() => {
                    window.location.href = 'login.html';
                });
            });

            // Adiciona evento ao botão '+'
            addLaudoButton.addEventListener('click', () => {
                window.location.href = 'add-vehicle.html';
            });

        } else {
            // Usuário não está logado, redireciona
            window.location.href = 'login.html';
        }
    });
});