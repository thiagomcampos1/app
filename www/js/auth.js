document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const messageEl = document.getElementById('message');

    // Se estiver na página de login
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = loginForm.email.value;
            const password = loginForm.password.value;
            
            auth.signInWithEmailAndPassword(email, password)
                .then((userCredential) => {
                    // Login com sucesso, vai para a página principal
                    window.location.href = 'index.html';
                })
                .catch((error) => {
                    messageEl.textContent = 'Erro: ' + error.message;
                });
        });
    }

    // Se estiver na página de cadastro
    if (registerForm) {
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = registerForm.name.value;
            const email = registerForm.email.value;
            const password = registerForm.password.value;

            auth.createUserWithEmailAndPassword(email, password)
                .then((userCredential) => {
                    // 1. Usuário criado no Auth
                    const user = userCredential.user;
                    
                    // 2. Salva o nome no Firestore (banco de dados)
                    return db.collection('users').doc(user.uid).set({
                        name: name,
                        email: email
                    });
                })
                .then(() => {
                    // 3. Sucesso, manda para o login
                    window.location.href = 'login.html';
                })
                .catch((error) => {
                    messageEl.textContent = 'Erro: ' + error.message;
                });
        });
    }
});