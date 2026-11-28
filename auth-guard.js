
(async function protectPage() {
    try {
        const { data, error } =
            await window.supabaseClient.auth.getSession();

        if (error) {
            throw error;
        }

        if (!data.session) {
            window.location.replace("auth.html");
            return;
        }

        document.documentElement.style.visibility = "visible";

    } catch (error) {
        console.error("Ошибка проверки авторизации:", error);

        document.body.innerHTML = `
            <div style="
                min-height:100vh;
                display:flex;
                align-items:center;
                justify-content:center;
                padding:25px;
                font-family:Arial,sans-serif;
                text-align:center;
                color:#171927;
            ">
                <div>
                    <h2>Не удалось проверить вход</h2>
                    <p>Проверьте подключение к интернету и обновите страницу.</p>
                    <button onclick="location.reload()" style="
                        padding:12px 22px;
                        border:0;
                        border-radius:9px;
                        background:#7357f5;
                        color:white;
                        cursor:pointer;
                    ">Повторить</button>
                </div>
            </div>
        `;

        document.documentElement.style.visibility = "visible";
    }
})();
