
const authForm = document.getElementById("authForm");
const authError = document.getElementById("authError");
const loginButton = document.getElementById("loginButton");

// Проверяем, есть ли уже активный вход
async function checkSession() {
    const { data, error } =
        await window.supabaseClient.auth.getSession();

    if (error) {
        showError("Не удалось проверить авторизацию.");
        return;
    }

    if (data.session) {
        window.location.replace("index.html");
    }
}

// Показываем сообщение об ошибке
function showError(message) {
    authError.textContent = message;
    authError.classList.add("visible");
}

// Вход в аккаунт
authForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    authError.classList.remove("visible");

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    loginButton.disabled = true;
    loginButton.textContent = "Входим...";

    const { data, error } =
        await window.supabaseClient.auth.signInWithPassword({
            email,
            password
        });

    if (error) {
        showError("Неверная почта или пароль. Проверьте данные и попробуйте ещё раз.");

        loginButton.disabled = false;
        loginButton.textContent = "Войти";
        return;
    }

    if (data.session) {
        window.location.replace("index.html");
    }
});

checkSession();
