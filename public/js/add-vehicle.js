document.addEventListener('DOMContentLoaded', () => {
    const addVehicleForm = document.getElementById('addVehicleForm');
    const saveButton = document.getElementById('saveButton');
    const messageEl = document.getElementById('message');
    let currentUser = null;

    // 1. Protege a página: Verifica se o usuário está logado
    auth.onAuthStateChanged((user) => {
        if (user) {
            currentUser = user; // Salva os dados do usuário logado
        } else {
            // Se não estiver logado, chuta de volta para o login
            window.location.href = 'login.html';
        }
    });

    // 2. Adiciona o evento de "submit" ao formulário
    addVehicleForm.addEventListener('submit', (e) => {
        e.preventDefault(); // Impede o recarregamento da página
        
        // Desabilita o botão para evitar cliques duplos
        saveButton.disabled = true;
        saveButton.textContent = 'Salvando...';
        messageEl.textContent = '';

        // 3. Pega todos os dados do formulário
        const vehicleData = {
            placa: addVehicleForm.placa.value,
            modelo: addVehicleForm.modelo.value,
            ano: Number(addVehicleForm.ano.value), // Converte ano para número
            chassi: addVehicleForm.chassi.value,
            renavam: addVehicleForm.renavam.value,
            cor: addVehicleForm.cor.value,
            km: Number(addVehicleForm.km.value), // Converte km para número
            created_by: currentUser.uid, // Associa o veículo ao usuário logado
            created_at: firebase.firestore.FieldValue.serverTimestamp() // Pega a data/hora atual
        };

        // 4. Salva o objeto no banco de dados Firestore
        db.collection('vehicles').add(vehicleData)
            .then(() => {
                // 5. Sucesso! Volta para o dashboard
                window.location.href = 'index.html';
            })
            .catch((error) => {
                // 6. Erro! Mostra a mensagem e reabilita o botão
                console.error("Erro ao salvar veículo: ", error);
                messageEl.textContent = "Erro ao salvar: " + error.message;
                saveButton.disabled = false;
                saveButton.textContent = 'Salvar';
            });
    });
});