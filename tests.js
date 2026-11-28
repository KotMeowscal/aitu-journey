/* =========================================================
   AITU JOURNEY — ПРАКТИКА
   ЕДИНАЯ СИСТЕМА ДАННЫХ
   ========================================================= */

let currentFilter = "all";


/* ---------------------------------------------------------
   ПОЛУЧЕНИЕ ДАННЫХ
   --------------------------------------------------------- */

function getData() {

    if (!window.AITU) {

        console.error(
            "AITU Journey: data.js не подключён."
        );

        return {
            tests: [],
            errors: []
        };
    }

    return AITU.getData();
}


/* ---------------------------------------------------------
   ДАТА
   --------------------------------------------------------- */

function todayISO() {

    return AITU.today();
}


function formatDate(value) {

    if (!value) {
        return "—";
    }

    const date =
        new Date(
            value + "T12:00:00"
        );

    if (
        Number.isNaN(
            date.getTime()
        )
    ) {

        return value;
    }

    return date.toLocaleDateString(
        "ru-RU",
        {
            day: "numeric",
            month: "short",
            year: "numeric"
        }
    );
}


/* ---------------------------------------------------------
   РЕЗУЛЬТАТ
   --------------------------------------------------------- */

function score(test) {

    const value =
        Number(
            test.score ??
            test.result ??
            test.points
        );

    return Number.isFinite(value)
        ? value
        : 0;
}


/* ---------------------------------------------------------
   ПРОВЕРКА: ЕНТ ИЛИ AET
   --------------------------------------------------------- */

function isENT(test) {

    const type =
        String(
            test.type ||
            test.name ||
            ""
        ).toLowerCase();


    return (

        test.isENT === true ||

        type.includes("ент") ||

        type.includes("ent")

    );
}


/* ---------------------------------------------------------
   ВСЕ ПРОБНИКИ
   --------------------------------------------------------- */

function getTests() {

    const data =
        getData();


    const tests =
        Array.isArray(
            data.tests
        )

            ? data.tests

            : [];


    return tests

        .map(
            (test, index) => ({

                ...test,

                _index: index,

                score:
                    score(test),

                date:
                    test.date ||
                    test.createdAt ||
                    todayISO()

            })
        )

        .sort(
            (a, b) =>

                new Date(
                    b.date
                )
                -
                new Date(
                    a.date
                )
        );
}


/* ---------------------------------------------------------
   СТАТИСТИКА
   --------------------------------------------------------- */

function renderStats() {

    const all =
        getTests();


    const ent =
        all.filter(
            isENT
        );


    const best =
        ent.length

            ? Math.max(
                ...ent.map(
                    score
                )
            )

            : null;


    const latest =
        ent.length

            ? ent[0]

            : null;


    document.getElementById(
        "testsCount"
    ).textContent =
        all.length;


    document.getElementById(
        "bestScore"
    ).textContent =

        best === null
            ? "—"
            : best;


    document.getElementById(
        "lastScore"
    ).textContent =

        latest
            ? score(latest)
            : "—";


    document.getElementById(
        "lastScoreDate"
    ).textContent =

        latest
            ? formatDate(
                latest.date
            )
            : "нет данных";


    const target =
        Number(
            getData()
                .goals
                ?.entTarget
        ) || 105;


    document.getElementById(
        "toGoal"
    ).textContent =

        best === null

            ? "—"

            : Math.max(
                0,
                target - best
            );
}


/* ---------------------------------------------------------
   СПИСОК ПРОБНИКОВ
   --------------------------------------------------------- */

function renderTests() {

    let list =
        getTests();


    if (
        currentFilter ===
        "ent"
    ) {

        list =
            list.filter(
                isENT
            );
    }


    if (
        currentFilter ===
        "aet"
    ) {

        list =
            list.filter(
                test =>
                    !isENT(test)
            );
    }


    const container =
        document.getElementById(
            "testsList"
        );


    if (!list.length) {

        container.innerHTML = `

            <div class="empty-practice">

                Пока нет сохранённых результатов.

            </div>

        `;

        renderLatest(null);

        return;
    }


    container.innerHTML =

        list
            .map(
                test => `

                    <div
                        class="test-row"
                        data-index="${test._index}"
                    >

                        <div class="test-score">

                            ${escapeHtml(
                                test.score
                            )}

                        </div>


                        <div class="test-main">

                            <strong>

                                ${escapeHtml(
                                    test.name ||
                                    "Результат"
                                )}

                            </strong>

                            <span>

                                ${
                                    isENT(test)
                                        ? "ЕНТ"
                                        : "AET"
                                }

                                ·

                                ${formatDate(
                                    test.date
                                )}

                            </span>

                        </div>


                        <div class="test-result">

                            <strong>

                                ${escapeHtml(
                                    test.score
                                )}

                            </strong>

                            <span>
                                баллов
                            </span>

                        </div>

                    </div>

                `
            )
            .join("");


    list.forEach(
        test => {

            const row =
                container.querySelector(
                    `.test-row[data-index="${test._index}"]`
                );


            if (!row) {
                return;
            }


            row.addEventListener(
                "click",
                () => {

                    const data =
                        getData();


                    const original =
                        data.tests[
                            test._index
                        ];


                    renderLatest(
                        original
                    );

                }
            );

        }
    );


    renderLatest(
        list[0]
    );
}


/* ---------------------------------------------------------
   ПОСЛЕДНИЙ РЕЗУЛЬТАТ
   --------------------------------------------------------- */

function renderLatest(test) {

    const title =
        document.getElementById(
            "latestTitle"
        );


    const details =
        document.getElementById(
            "latestDetails"
        );


    if (!test) {

        title.textContent =
            "Пока нет данных";


        details.innerHTML = `

            <div class="empty-practice">

                Добавь первый пробник,
                чтобы здесь появился разбор.

            </div>

        `;

        return;
    }


    const correct =
        Number(
            test.correct
        );


    const total =
        Number(
            test.total
        );


    const percentage =

        Number.isFinite(correct) &&

        Number.isFinite(total) &&

        total > 0

            ? Math.round(
                correct /
                total *
                100
            )

            : null;


    title.textContent =
        test.name ||
        "Пробник";


    details.innerHTML = `

        <div class="latest-score">

            <strong>

                ${escapeHtml(
                    score(test)
                )}

            </strong>

            <span>

                ${
                    isENT(test)
                        ? "баллов ЕНТ"
                        : "результат AET"
                }

                ·

                ${formatDate(
                    test.date
                )}

            </span>

        </div>


        <div class="detail-grid">

            <div class="detail-box">

                <span>
                    Правильных
                </span>

                <strong>

                    ${
                        Number.isFinite(
                            correct
                        )

                            ? correct

                            : "—"
                    }

                </strong>

            </div>


            <div class="detail-box">

                <span>
                    Процент
                </span>

                <strong>

                    ${
                        percentage === null

                            ? "—"

                            : percentage + "%"
                    }

                </strong>

            </div>

        </div>


        ${
            test.note

                ? `

                    <div class="latest-note">

                        ${escapeHtml(
                            test.note
                        )}

                    </div>

                  `

                : ""
        }

    `;
}


/* ---------------------------------------------------------
   БАЗА ОШИБОК
   --------------------------------------------------------- */

function renderErrors() {

    const data =
        getData();


    const list =
        document.getElementById(
            "errorsList"
        );


    const errors =

        Array.isArray(
            data.errors
        )

            ? [...data.errors]

            : [];


    errors.sort(
        (a, b) =>

            String(
                b.date || ""
            )
            .localeCompare(
                String(
                    a.date || ""
                )
            )
    );


    const open =
        errors.filter(
            error =>
                !error.fixed
        ).length;


    document.getElementById(
        "openErrors"
    ).textContent =
        open;


    document.getElementById(
        "allErrors"
    ).textContent =
        errors.length;


    document.getElementById(
        "fixedErrors"
    ).textContent =

        errors.length -
        open;


    if (!errors.length) {

        list.innerHTML = `

            <div class="empty-practice">

                Ошибок пока нет.
                После пробников добавляй сюда
                вопросы, которые нужно повторить.

            </div>

        `;

        return;
    }


    list.innerHTML =

        errors
            .map(
                (error, index) => `

                    <div
                        class="error-row ${
                            error.fixed
                                ? "fixed"
                                : ""
                        }"
                    >

                        <div class="error-dot"></div>


                        <div>

                            <strong>

                                ${escapeHtml(
                                    error.topic ||
                                    "Без темы"
                                )}

                            </strong>


                            <p>

                                ${escapeHtml(
                                    error.question ||
                                    ""
                                )}

                            </p>


                            <div
                                class="error-meta"
                            >

                                <span
                                    class="error-tag"
                                >

                                    ${escapeHtml(
                                        error.subject ||
                                        "—"
                                    )}

                                </span>


                                <span
                                    class="error-tag"
                                >

                                    ${escapeHtml(
                                        error.reason ||
                                        "—"
                                    )}

                                </span>


                                <span
                                    class="error-tag"
                                >

                                    ${formatDate(
                                        error.date
                                    )}

                                </span>

                            </div>

                        </div>


                        <div
                            class="error-actions"
                        >

                            <button
                                class="error-action"
                                data-action="toggle"
                                data-index="${index}"
                            >

                                ${
                                    error.fixed
                                        ? "Открыть"
                                        : "Исправлено"
                                }

                            </button>


                            <button
                                class="error-action"
                                data-action="delete"
                                data-index="${index}"
                            >

                                Удалить

                            </button>

                        </div>

                    </div>

                `
            )
            .join("");


    list
        .querySelectorAll(
            ".error-action"
        )
        .forEach(
            button => {

                button.addEventListener(
                    "click",
                    () => {

                        const index =
                            Number(
                                button.dataset.index
                            );


                        const action =
                            button.dataset.action;


                        const data =
                            getData();


                        if (
                            !data.errors[index]
                        ) {

                            return;
                        }


                        if (
                            action ===
                            "toggle"
                        ) {

                            data.errors[index]
                                .fixed =

                                !data.errors[index]
                                    .fixed;

                        }


                        if (
                            action ===
                            "delete"
                        ) {

                            data.errors.splice(
                                index,
                                1
                            );

                        }


                        AITU.save(
                            data
                        );


                        renderPage();

                    }
                );

            }
        );
}


/* ---------------------------------------------------------
   МОДАЛЬНЫЕ ОКНА
   --------------------------------------------------------- */

function openModal(id) {

    document
        .getElementById(id)
        .classList.add("open");
}


function closeModal(id) {

    document
        .getElementById(id)
        .classList.remove("open");
}


/* ---------------------------------------------------------
   ДОБАВИТЬ ПРОБНИК
   --------------------------------------------------------- */

function addTest(event) {

    event.preventDefault();


    const form =
        event.currentTarget;


    const formData =
        new FormData(form);


    const type =
        formData.get("type");


    const name =
        String(
            formData.get("name") || ""
        ).trim();


    const date =
        formData.get("date");


    const scoreValue =
        Number(
            formData.get("score")
        );


    const correctValue =
        formData.get("correct");


    const totalValue =
        formData.get("total");


    const note =
        String(
            formData.get("note") || ""
        ).trim();


    AITU.addTest({

        type:

            type === "ЕНТ"
                ? "ENT"
                : "AET",

        name:

            name ||
            "Пробник",

        date:

            date ||
            todayISO(),

        score:

            scoreValue,

        correct:

            correctValue
                ? Number(
                    correctValue
                )
                : null,

        total:

            totalValue
                ? Number(
                    totalValue
                )
                : null,

        note:

            note

    });


    closeModal(
        "testModal"
    );


    form.reset();


    form.elements.date.value =
        todayISO();


    renderPage();
}


/* ---------------------------------------------------------
   ДОБАВИТЬ ОШИБКУ
   --------------------------------------------------------- */

function addError(event) {

    event.preventDefault();


    const form =
        event.currentTarget;


    const formData =
        new FormData(form);


    AITU.addError({

        subject:

            formData.get(
                "subject"
            ),

        topic:

            String(
                formData.get(
                    "topic"
                ) || ""
            ).trim(),

        question:

            String(
                formData.get(
                    "question"
                ) || ""
            ).trim(),

        reason:

            formData.get(
                "reason"
            ),

        date:

            todayISO()

    });


    closeModal(
        "errorModal"
    );


    form.reset();


    renderPage();
}


/* ---------------------------------------------------------
   БЕЗОПАСНЫЙ HTML
   --------------------------------------------------------- */

function escapeHtml(value) {

    return String(
        value ?? ""
    )

        .replaceAll(
            "&",
            "&amp;"
        )

        .replaceAll(
            "<",
            "&lt;"
        )

        .replaceAll(
            ">",
            "&gt;"
        )

        .replaceAll(
            '"',
            "&quot;"
        )

        .replaceAll(
            "'",
            "&#039;"
        );
}


/* ---------------------------------------------------------
   ОБНОВЛЕНИЕ СТРАНИЦЫ
   --------------------------------------------------------- */

function renderPage() {

    const dateElement =
        document.getElementById(
            "currentDate"
        );


    if (dateElement) {

        dateElement.textContent =

            new Date()
                .toLocaleDateString(
                    "ru-RU",
                    {
                        day: "numeric",
                        month: "long",
                        year: "numeric"
                    }
                );
    }


    renderStats();

    renderTests();

    renderErrors();
}


/* ---------------------------------------------------------
   ИНИЦИАЛИЗАЦИЯ
   --------------------------------------------------------- */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        /*
           Переключение вкладок
        */

        document
            .querySelectorAll(
                ".practice-tab"
            )
            .forEach(
                button => {

                    button.addEventListener(
                        "click",
                        () => {

                            document
                                .querySelectorAll(
                                    ".practice-tab, .practice-tab-content"
                                )
                                .forEach(
                                    element =>
                                        element.classList.remove(
                                            "active"
                                        )
                                );


                            button.classList.add(
                                "active"
                            );


                            const tab =
                                document.getElementById(
                                    "tab-" +
                                    button.dataset.tab
                                );


                            if (tab) {

                                tab.classList.add(
                                    "active"
                                );

                            }

                        }
                    );

                }
            );


        /*
           Карточки тренировок
        */

        document
            .querySelectorAll(
                ".training-card"
            )
            .forEach(
                button => {

                    button.addEventListener(
                        "click",
                        () => {

                            if (
                                button.dataset.training ===
                                "AET"
                            ) {

                                location.href =
                                    "aet.html";

                            } else {

                                location.href =
                                    "subjects.html";

                            }

                        }
                    );

                }
            );


        /*
           Добавление пробника
        */

        document
            .getElementById(
                "addTestButton"
            )
            .addEventListener(
                "click",
                () =>
                    openModal(
                        "testModal"
                    )
            );


        /*
           Добавление ошибки
        */

        document
            .getElementById(
                "addErrorButton"
            )
            .addEventListener(
                "click",
                () =>
                    openModal(
                        "errorModal"
                    )
            );


        /*
           Закрытие модальных окон
        */

        document
            .querySelectorAll(
                "[data-close]"
            )
            .forEach(
                button => {

                    button.addEventListener(
                        "click",
                        () =>
                            closeModal(
                                button.dataset.close
                            )
                    );

                }
            );


        document
            .querySelectorAll(
                ".modal"
            )
            .forEach(
                modal => {

                    modal.addEventListener(
                        "click",
                        event => {

                            if (
                                event.target ===
                                modal
                            ) {

                                modal.classList.remove(
                                    "open"
                                );

                            }

                        }
                    );

                }
            );


        /*
           Escape закрывает окно
        */

        document.addEventListener(
            "keydown",
            event => {

                if (
                    event.key ===
                    "Escape"
                ) {

                    document
                        .querySelectorAll(
                            ".modal.open"
                        )
                        .forEach(
                            modal =>
                                modal.classList.remove(
                                    "open"
                                )
                        );

                }

            }
        );


        /*
           Формы
        */

        document
            .getElementById(
                "testForm"
            )
            .addEventListener(
                "submit",
                addTest
            );


        document
            .getElementById(
                "errorForm"
            )
            .addEventListener(
                "submit",
                addError
            );


        /*
           Фильтр
        */

        document
            .getElementById(
                "testFilter"
            )
            .addEventListener(
                "change",
                event => {

                    currentFilter =
                        event.target.value;

                    renderTests();

                }
            );


        /*
           Дата в форме
        */

        document
            .querySelector(
                '#testForm [name="date"]'
            )
            .value =
            todayISO();


        renderPage();

    }
);


/* ---------------------------------------------------------
   СИНХРОНИЗАЦИЯ
   --------------------------------------------------------- */

window.addEventListener(
    "aituDataUpdated",
    () => {

        renderPage();

    }
);


window.addEventListener(
    "storage",
    event => {

        if (
            event.key ===
            "aituJourneyData"
        ) {

            renderPage();

        }

    }
);