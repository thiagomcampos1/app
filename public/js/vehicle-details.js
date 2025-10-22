document.addEventListener('DOMContentLoaded', () => {
    
    // Elementos da Página
    const vehicleTitle = document.getElementById('vehicleTitle');
    const photoGallery = document.getElementById('photoGallery');
    const uploadForm = document.getElementById('uploadPhotoForm');
    const fileInput = document.getElementById('photo');
    const fileNameEl = document.querySelector('.file-name');
    const savePhotoButton = document.getElementById('savePhotoButton');
    const uploadMessage = document.getElementById('uploadMessage');
    const viewReportButton = document.getElementById('viewReportButton'); 

    let currentUser = null;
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
                    vehicleTitle.textContent = `Placa: ${vehicleData.placa}`;
                    document.getElementById('placa').textContent = vehicleData.placa;
                    document.getElementById('modelo').textContent = vehicleData.modelo;
                    document.getElementById('ano').textContent = vehicleData.ano;
                    document.getElementById('chassi').textContent = vehicleData.chassi;
                    document.getElementById('renavam').textContent = vehicleData.renavam;
                    document.getElementById('cor').textContent = vehicleData.cor;
                    document.getElementById('km').textContent = vehicleData.km;

                    // Define o link do botão de visualizar laudo
                    viewReportButton.href = `view-report.html?id=${vehicleId}`;

                } else {
                    alert("Veículo não encontrado.");
                    window.location.href = 'index.html';
                }
            });
    }

    // 3. FUNÇÃO PARA CARREGAR AS FOTOS (com botão de deletar)
    function loadVehiclePhotos() {
        db.collection('vehicles').doc(vehicleId).collection('photos')
          .orderBy('uploadedAt', 'desc')
          .onSnapshot((snapshot) => {
            if (snapshot.empty) {
                photoGallery.innerHTML = '<p class="text-gray-500 col-span-3">Nenhuma foto adicionada.</p>';
                return;
            }
            photoGallery.innerHTML = ''; 
            snapshot.forEach((doc) => {
                const photo = doc.data();
                const photoId = doc.id; // Pega o ID do documento da foto

                // Cria um container para a imagem e o botão
                const photoContainer = document.createElement('div');
                photoContainer.className = "relative group"; // Para posicionar o botão

                const imgEl = document.createElement('img');
                imgEl.src = photo.imageData; 
                imgEl.className = "w-full h-24 object-cover rounded-lg shadow-md";
                photoContainer.appendChild(imgEl);

                // Cria o botão de deletar
                const deleteButton = document.createElement('button');
                deleteButton.innerHTML = '&times;'; // Símbolo 'X'
                deleteButton.className = "absolute top-1 right-1 bg-red-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity";
                deleteButton.dataset.photoId = photoId; // Guarda o ID no botão
                
                // Adiciona evento de clique ao botão
                deleteButton.addEventListener('click', () => deletePhoto(photoId));
                
                photoContainer.appendChild(deleteButton);
                photoGallery.appendChild(photoContainer);
            });
          });
    }

    // 3.1 FUNÇÃO PARA DELETAR UMA FOTO
    async function deletePhoto(photoId) {
        if (!vehicleId || !photoId) return;

        // Confirmação
        if (!confirm("Tem certeza que deseja apagar esta foto?")) {
            return;
        }

        try {
            // Deleta o documento da foto no Firestore
            await db.collection('vehicles').doc(vehicleId).collection('photos').doc(photoId).delete();
            // A galeria se atualizará automaticamente por causa do onSnapshot
            console.log("Foto deletada com sucesso!");
        } catch (error) {
            console.error("Erro ao deletar foto: ", error);
            alert("Erro ao deletar a foto.");
        }
    }

    // 4. LÓGICA DE AUTENTICAÇÃO
    auth.onAuthStateChanged((user) => {
        if (user) {
            currentUser = user;
            loadVehicleDetails();
            loadVehiclePhotos();
        } else {
            window.location.href = 'login.html';
        }
    });

    // 5. LÓGICA DE UPLOAD DE FOTOS (Usando Base64)
    fileInput.addEventListener('change', () => {
        if (fileInput.files.length > 0) {
            fileNameEl.textContent = fileInput.files[0].name;
        } else {
            fileNameEl.textContent = 'Nenhum arquivo...';
        }
    });

    uploadForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const file = fileInput.files[0];
        if (!file) return;

        if (file.size > 1048576) { 
            uploadMessage.textContent = 'Erro: A foto é muito grande! (Max 1MB)';
            return;
        }
        
        savePhotoButton.disabled = true;
        savePhotoButton.textContent = 'Enviando...';
        uploadMessage.textContent = 'Convertendo imagem, aguarde...';

        const reader = new FileReader();
        reader.readAsDataURL(file); 
        
        reader.onload = () => {
            const base64String = reader.result; 

            db.collection('vehicles').doc(vehicleId).collection('photos').add({
                imageData: base64String, 
                uploadedAt: firebase.firestore.FieldValue.serverTimestamp()
            })
            .then(() => {
                uploadMessage.textContent = 'Foto enviada com sucesso!';
                fileNameEl.textContent = 'Nenhum arquivo...';
                uploadForm.reset(); 
                savePhotoButton.disabled = false;
                savePhotoButton.textContent = 'Enviar Foto';
                setTimeout(() => uploadMessage.textContent = '', 3000);
            })
            .catch((error) => {
                console.error("Erro ao salvar no Firestore: ", error);
                uploadMessage.textContent = 'Erro ao salvar: ' + error.message;
                savePhotoButton.disabled = false;
                savePhotoButton.textContent = 'Enviar Foto';
            });
        };
        reader.onerror = (error) => {
            console.error("Erro ao ler arquivo: ", error);
            uploadMessage.textContent = 'Erro ao ler o arquivo.';
            savePhotoButton.disabled = false;
            savePhotoButton.textContent = 'Enviar Foto';
        };
    });

    // --- ADICIONA BOTÃO DE DELETAR LAUDO DINAMICAMENTE ---
    const deleteReportButton = document.createElement('button');
    deleteReportButton.id = 'deleteReportButton';
    deleteReportButton.textContent = 'Apagar Laudo Completo';
    deleteReportButton.className = 'mt-6 w-full max-w-lg mx-auto block py-3 px-4 rounded-lg shadow-sm text-lg font-medium text-white bg-red-600 hover:bg-red-700';
    
    // Adiciona o botão ao final do <main>
    document.querySelector('main').appendChild(deleteReportButton);

    // Adiciona evento de clique ao botão de deletar laudo
    deleteReportButton.addEventListener('click', deleteEntireReport);

    // 7. FUNÇÃO PARA DELETAR O LAUDO INTEIRO
    async function deleteEntireReport() {
        if (!vehicleId || !currentUser) return;

        // --- A SENHA MESTRE INSEGURA ---
        const masterPassword = "1234"; // NUNCA FAÇA ISSO EM UM APP REAL!
        const enteredPassword = prompt("Digite a senha para apagar o laudo:");

        if (enteredPassword === null) return; // Usuário cancelou

        if (enteredPassword !== masterPassword) {
            alert("Senha incorreta!");
            return;
        }

        // Segunda confirmação
        if (!confirm("ATENCAO!\n\nTem certeza que deseja apagar PERMANENTEMENTE este laudo e todas as suas fotos?\n\nEsta ACAO NAO pode ser desfeita.")) {
            return;
        }

        deleteReportButton.disabled = true;
        deleteReportButton.textContent = 'Apagando...';

        try {
            // 1. Deletar todas as fotos da subcoleção
            const photosQuery = await db.collection('vehicles').doc(vehicleId).collection('photos').get();
            const deletePromises = [];
            photosQuery.forEach(doc => {
                deletePromises.push(doc.ref.delete());
            });
            await Promise.all(deletePromises); // Espera todas as fotos serem deletadas

            // 2. Deletar o documento principal do veículo
            await db.collection('vehicles').doc(vehicleId).delete();

            // 3. Voltar para o dashboard
            alert("Laudo apagado com sucesso!");
            window.location.href = 'index.html';

        } catch (error) {
            console.error("Erro ao apagar o laudo: ", error);
            alert("Erro ao apagar o laudo.");
            deleteReportButton.disabled = false;
            deleteReportButton.textContent = 'Apagar Laudo Completo';
        }
    }
    
    // Adiciona o evento ao botão de visualizar laudo
    viewReportButton.addEventListener('click', (e) => {
         e.preventDefault(); // Previne o comportamento padrão do link
         // Só navega se o href já tiver sido definido pela função loadVehicleDetails
         if(viewReportButton.href && viewReportButton.href !== '#' && !viewReportButton.href.endsWith('#')) {
             window.location.href = viewReportButton.href;
         }
    });

}); // Fim do DOMContentLoaded