/* =========================================================
   AITU JOURNEY — SUBJECTS
========================================================= */


/* =========================================================
   SUBJECTS
========================================================= */

const SUBJECTS = {

    english: {
        id: "english",
        name: "English",
        description: "Vocabulary, Grammar, Reading, Listening",
        icon: "🇬🇧",
        color: "#5f8ff4",
        soft: "#edf3ff",
        priority: "high"
    },

    history: {
        id: "history",
        name: "История Казахстана",
        description: "История Казахстана для ЕНТ",
        icon: "🇰🇿",
        color: "#e66c6c",
        soft: "#fff0f0",
        priority: "high"
    },

    algebra: {
        id: "algebra",
        name: "Алгебра",
        description: "Алгебра и профильная математика",
        icon: "∑",
        color: "#f0a52c",
        soft: "#fff5e6",
        priority: "medium"
    },

    informatics: {
        id: "informatics",
        name: "Информатика",
        description: "Информатика, алгоритмы и Cybersecurity",
        icon: "💻",
        color: "#4dbb88",
        soft: "#eaf9f2",
        priority: "medium"
    }

};


/* =========================================================
   DATA
========================================================= */

function getData() {

    const raw = localStorage.getItem("aituJourneyData");

    if (!raw) {
        return {
            tasks: [],
            studySessions: [],
            tests: [],
            errors: [],
            achievements: [],
            entScores: []
        };
    }

    try {

        const data = JSON.parse(raw);

        return {
            tasks: Array.isArray(data.tasks)
                ? data.tasks
                : [],

            studySessions: Array.isArray(data.studySessions)
                ? data.studySessions
                : [],

            tests: Array.isArray(data.tests)
                ? data.tests
                : [],

            errors: Array.isArray(data.errors)
                ? data.errors
                : [],

            achievements: Array.isArray(data.achievements)
                ? data.achievements
                : [],

            entScores: Array.isArray(data.entScores)
                ? data.entScores
                : []
        };

    } catch {

        return {
            tasks: [],
            studySessions: [],
            tests: [],
            errors: [],
            achievements: [],
            entScores: []
        };

    }

}


/* =========================================================
   DATE
========================================================= */

function getToday() {

    const date = new Date();

    const year = date.getFullYear();

    const month = String(
        date.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
        date.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


function formatDate(dateString) {

    if (!dateString) {
        return "";
    }

    const date = new Date(`${dateString}T00:00:00`);

    return new Intl.DateTimeFormat(
        "ru-RU",
        {
            day: "numeric",
            month: "short"
        }
    ).format(date);

}


function updateDate() {

    const element =
        document.getElementById("currentDate");

    if (!element) {
        return;
    }

    const now = new Date();

    element.textContent =
        new Intl.DateTimeFormat(
            "ru-RU",
            {
                day: "numeric",
                month: "long",
                year: "numeric"
            }
        ).format(now);

}


/* =========================================================
   HELPERS
========================================================= */

function getSubjectData(subjectId, data) {

    const subject =
        SUBJECTS[subjectId];

    if (!subject) {
        return null;
    }


    const sessions =
        data.studySessions.filter(
            session =>
                session.subjectId === subjectId ||
                session.subject === subjectId
        );


    const tasks =
        data.tasks.filter(
            task =>
                task.subjectId === subjectId ||
                task.subject === subjectId
        );


    const completedTasks =
        tasks.filter(
            task =>
                task.completed === true ||
                task.status === "completed"
        );


    const minutes =
        sessions.reduce(
            (sum, session) =>
                sum + Number(session.minutes || 0),
            0
        );


    const taskMinutes =
        completedTasks.reduce(
            (sum, task) =>
                sum + Number(task.minutes || 0),
            0
        );


    return {

        ...subject,

        sessions,

        tasks,

        completedTasks,

        minutes: minutes + taskMinutes,

        taskCount: completedTasks.length

    };

}


/* =========================================================
   PROGRESS
========================================================= */

function calculateProgress(subjectData) {

    if (!subjectData) {
        return 0;
    }


    /*
       Пока у нас нет полноценной системы тем,
       поэтому прогресс рассчитываем аккуратно.

       Чем больше выполненных задач и занятий,
       тем выше показатель.

       Позже здесь подключим реальные темы.
    */

    const tasks =
        subjectData.completedTasks.length;

    const sessions =
        subjectData.sessions.length;


    if (tasks === 0 && sessions === 0) {
        return 0;
    }


    const score =
        (tasks * 8) +
        (sessions * 4);


    return Math.min(
        100,
        score
    );

}


/* =========================================================
   SUBJECT CARD
========================================================= */

function createSubjectCard(subjectData) {

    const progress =
        calculateProgress(subjectData);


    const priorityText =
        subjectData.priority === "high"
            ? "ВЫСОКИЙ"
            : "СРЕДНИЙ";


    const priorityClass =
        subjectData.priority === "high"
            ? ""
            : "medium";


    return `

        <article
            class="subject-card"
            style="
                --subject-color: ${subjectData.color};
                --subject-soft: ${subjectData.soft};
            "
        >

            <div class="subject-card-top">

                <div class="subject-card-info">

                    <div class="subject-card-icon">
                        ${subjectData.icon}
                    </div>

                    <div class="subject-card-title">

                        <strong>
                            ${subjectData.name}
                        </strong>

                        <span>
                            ${subjectData.description}
                        </span>

                    </div>

                </div>


                <div
                    class="subject-priority ${priorityClass}"
                >
                    ${priorityText}
                </div>

            </div>


            <div class="subject-progress-head">

                <span>
                    Прогресс
                </span>

                <strong>
                    ${progress}%
                </strong>

            </div>


            <div class="subject-progress">

                <div
                    class="subject-progress-fill"
                    style="width: ${progress}%"
                ></div>

            </div>


            <div class="subject-meta">

                <div class="subject-meta-item">

                    <span>
                        ВРЕМЯ
                    </span>

                    <strong>
                        ${formatMinutes(subjectData.minutes)}
                    </strong>

                </div>


                <div class="subject-meta-item">

                    <span>
                        ЗАНЯТИЙ
                    </span>

                    <strong>
                        ${subjectData.sessions.length}
                    </strong>

                </div>


                <div class="subject-meta-item">

                    <span>
                        ЗАДАЧ
                    </span>

                    <strong>
                        ${subjectData.taskCount}
                    </strong>

                </div>

            </div>

        </article>

    `;

}


/* =========================================================
   FORMAT MINUTES
========================================================= */

function formatMinutes(minutes) {

    minutes = Number(minutes || 0);

    if (minutes < 60) {
        return `${minutes} мин`;
    }

    const hours =
        Math.floor(minutes / 60);

    const rest =
        minutes % 60;


    if (rest === 0) {
        return `${hours} ч`;
    }


    return `${hours} ч ${rest} мин`;

}


/* =========================================================
   RENDER SUBJECTS
========================================================= */

function renderSubjects(data) {

    const container =
        document.getElementById("subjectsGrid");

    if (!container) {
        return;
    }


    const html =
        Object.keys(SUBJECTS)
            .map(id =>
                createSubjectCard(
                    getSubjectData(id, data)
                )
            )
            .join("");


    container.innerHTML = html;

}


/* =========================================================
   GLOBAL STATS
========================================================= */

function renderStats(data) {

    const sessions =
        data.studySessions;


    const totalSessionMinutes =
        sessions.reduce(
            (sum, session) =>
                sum + Number(session.minutes || 0),
            0
        );


    const completedTasks =
        data.tasks.filter(
            task =>
                task.completed === true ||
                task.status === "completed"
        );


    const today =
        getToday();


    const todayMinutes =
        sessions
            .filter(
                session =>
                    session.date === today
            )
            .reduce(
                (sum, session) =>
                    sum + Number(session.minutes || 0),
                0
            );


    const activeDates =
        new Set(
            sessions
                .map(session => session.date)
                .filter(Boolean)
        );


    const totalStudyTime =
        document.getElementById(
            "totalStudyTime"
        );

    const totalTasks =
        document.getElementById(
            "totalTasks"
        );

    const todayStudyTime =
        document.getElementById(
            "todayStudyTime"
        );

    const activeDays =
        document.getElementById(
            "activeDays"
        );


    if (totalStudyTime) {
        totalStudyTime.textContent =
            formatMinutes(totalSessionMinutes);
    }


    if (totalTasks) {
        totalTasks.textContent =
            completedTasks.length;
    }


    if (todayStudyTime) {
        todayStudyTime.textContent =
            formatMinutes(todayMinutes);
    }


    if (activeDays) {
        activeDays.textContent =
            activeDates.size;
    }

}


/* =========================================================
   PRIORITIES
========================================================= */

function renderPriorities(data) {

    const container =
        document.getElementById(
            "priorityList"
        );

    if (!container) {
        return;
    }


    const subjects =
        Object.keys(SUBJECTS)
            .map(id =>
                getSubjectData(id, data)
            )
            .sort(
                (a, b) =>
                    calculateProgress(a) -
                    calculateProgress(b)
            );


    const descriptions = {

        english:
            "Главная зона роста",

        history:
            "Нужно системно изучать темы",

        algebra:
            "Поддерживать регулярной практикой",

        informatics:
            "Развивать базу и углублять знания"

    };


    container.innerHTML =
        subjects
            .map(
                (subject, index) => {

                    const progress =
                        calculateProgress(subject);


                    return `

                        <div class="subject-priority-row">

                            <div class="priority-number">
                                ${String(index + 1).padStart(2, "0")}
                            </div>


                            <div class="priority-content">

                                <strong>
                                    ${subject.name}
                                </strong>

                                <span>
                                    ${descriptions[subject.id]}
                                </span>

                            </div>


                            <div class="priority-percent">
                                ${progress}%
                            </div>

                        </div>

                    `;

                }
            )
            .join("");

}


/* =========================================================
   ACTIVITY
========================================================= */

function renderActivity(data) {

    const container =
        document.getElementById(
            "activityList"
        );

    if (!container) {
        return;
    }


    const sessions =
        [...data.studySessions]
            .sort(
                (a, b) =>
                    new Date(
                        `${b.date || ""}T00:00:00`
                    ) -
                    new Date(
                        `${a.date || ""}T00:00:00`
                    )
            )
            .slice(0, 5);


    if (sessions.length === 0) {

        container.innerHTML = `

            <div class="subjects-empty">
                Пока нет занятий.<br>
                Добавь первое занятие — оно появится здесь.
            </div>

        `;

        return;
    }


    container.innerHTML =
        sessions
            .map(
                session => {

                    const subject =
                        SUBJECTS[
                            session.subjectId ||
                            session.subject
                        ];


                    if (!subject) {
                        return "";
                    }


                    return `

                        <div class="activity-item">

                            <div
                                class="activity-icon"
                                style="
                                    background: ${subject.soft};
                                "
                            >
                                ${subject.icon}
                            </div>


                            <div class="activity-content">

                                <strong>
                                    ${session.title || "Занятие"}
                                </strong>

                                <span>
                                    ${subject.name}
                                    ·
                                    ${formatDate(session.date)}
                                </span>

                            </div>


                            <div class="activity-time">
                                ${session.minutes || 0} мин
                            </div>

                        </div>

                    `;

                }
            )
            .join("");

}


/* =========================================================
   RENDER EVERYTHING
========================================================= */

function render() {

    const data =
        getData();


    renderSubjects(data);

    renderStats(data);

    renderPriorities(data);

    renderActivity(data);

}


/* =========================================================
   MODAL
========================================================= */

const modal =
    document.getElementById(
        "sessionModal"
    );


const openButton =
    document.getElementById(
        "addSessionButton"
    );


const closeButton =
    document.getElementById(
        "closeSessionModal"
    );


const form =
    document.getElementById(
        "sessionForm"
    );


const dateInput =
    document.getElementById(
        "sessionDate"
    );


function openModal() {

    if (!modal) {
        return;
    }

    modal.classList.add("active");

}


function closeModal() {

    if (!modal) {
        return;
    }

    modal.classList.remove("active");

}


if (openButton) {

    openButton.addEventListener(
        "click",
        openModal
    );

}


if (closeButton) {

    closeButton.addEventListener(
        "click",
        closeModal
    );

}


if (modal) {

    modal.addEventListener(
        "click",
        event => {

            if (
                event.target === modal
            ) {
                closeModal();
            }

        }
    );

}


/* =========================================================
   SAVE SESSION (БЕЗОПАСНАЯ ИСПРАВЛЕННАЯ ВЕРСИЯ)
========================================================= */

if (form) {

    form.addEventListener(
        "submit",
        event => {

            event.preventDefault();


            const subject =
                document.getElementById(
                    "sessionSubject"
                ).value;


            const title =
                document.getElementById(
                    "sessionTitle"
                ).value.trim();


            const minutes =
                Number(
                    document.getElementById(
                        "sessionMinutes"
                    ).value
                );


            const date =
                document.getElementById(
                    "sessionDate"
                ).value;


            if (
                !subject ||
                !title ||
                !minutes ||
                !date
            ) {
                return;
            }


            // Сопоставляем ключи с красивыми названиями предметов
            const subjectNames = {
                english: "English",
                history: "История Казахстана",
                algebra: "Алгебра",
                informatics: "Информатика"
            };

            const fullSubjectName = subjectNames[subject] || "English";


            // Получаем текущие данные через безопасную функцию AITU из data.js
            const data = (typeof AITU !== "undefined" && typeof AITU.getData === "function") 
                ? AITU.getData() 
                : (JSON.parse(localStorage.getItem("aituJourneyData")) || {});


            if (!Array.isArray(data.studySessions)) {
                data.studySessions = [];
            }

            if (!Array.isArray(data.activities)) {
                data.activities = [];
            }

            if (!Array.isArray(data.tasks)) {
                data.tasks = [];
            }


            const nowISO = new Date().toISOString();
            const sessionObjId = "session-" + Date.now();


            // 1. Для страницы "Предметы"
            data.studySessions.push({
                id: sessionObjId,
                date: date,
                subjectId: subject,
                title: title,
                minutes: minutes,
                createdAt: nowISO
            });


            // 2. Для Главной страницы (Время занятий + Стрик)
            data.activities.push({
                id: "activity-" + Date.now(),
                taskId: sessionObjId,
                date: date,
                subject: fullSubjectName,
                task: title,
                minutes: minutes,
                completed: true,
                createdAt: nowISO
            });


            // 3. Для списка задач и прогресс-баров предметов на Главной
            data.tasks.push({
                id: sessionObjId,
                date: date,
                subject: fullSubjectName,
                title: title,
                minutes: minutes,
                completed: true,
                done: true,
                completedAt: nowISO,
                createdAt: nowISO
            });


            // Сохраняем данные через AITU.save (или через localStorage)
            if (typeof AITU !== "undefined" && typeof AITU.save === "function") {
                AITU.save(data);
            } else {
                localStorage.setItem("aituJourneyData", JSON.stringify(data));
                window.dispatchEvent(new Event("aituDataUpdated"));
            }


            form.reset();


            if (dateInput) {
                dateInput.value = getToday();
            }


            closeModal();


            render();

        }
    );

}

/* =========================================================
   INIT
========================================================= */

if (dateInput) {

    dateInput.value =
        getToday();

}


updateDate();

render();