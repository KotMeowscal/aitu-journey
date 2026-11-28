/* =========================================================
   AITU JOURNEY — ГЛАВНАЯ
   =========================================================
   ВАЖНО:
   Этот файл работает через общий data.js.

   НЕ использует отдельный localStorage.
   НЕ удаляет старую историю.
   НЕ создаёт второй storage.

   Все задачи / активности / пробники берутся
   из общего AITU Journey.
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    "use strict";


    /* =====================================================
       ELEMENTS
    ===================================================== */

    const tasksContainer =
        document.getElementById("tasksContainer");

    const emptyTasks =
        document.getElementById("emptyTasks");

    const addTaskBtn =
        document.getElementById("addTaskBtn");

    const modal =
        document.getElementById("modal");

    const closeModal =
        document.getElementById("closeModal");

    const taskForm =
        document.getElementById("taskForm");

    const taskSubject =
        document.getElementById("taskSubject");

    const taskTitle =
        document.getElementById("taskTitle");

    const taskMinutes =
        document.getElementById("taskMinutes");


    /* =====================================================
       CHECK DATA LAYER
    ===================================================== */

    function getData() {

        if (
            typeof window.AITU === "undefined" ||
            typeof AITU.getData !== "function"
        ) {

            console.error(
                "AITU Journey: data.js не найден."
            );

            return {
                tasks: [],
                activities: [],
                tests: [],
                subjects: {}
            };
        }


        const data =
            AITU.getData() || {};


        if (!Array.isArray(data.tasks)) {
            data.tasks = [];
        }

        if (!Array.isArray(data.activities)) {
            data.activities = [];
        }

        if (!Array.isArray(data.tests)) {
            data.tests = [];
        }


        return data;
    }


    function saveData(data) {

        if (
            typeof window.AITU !== "undefined" &&
            typeof AITU.save === "function"
        ) {

            return AITU.save(data);
        }


        /*
           Запасной вариант.
           Используем тот же ключ, что и data.js.
           Старые данные НЕ удаляем.
        */

        try {

            localStorage.setItem(
                "aituJourneyData",
                JSON.stringify(data)
            );

            window.dispatchEvent(
                new CustomEvent("aituDataUpdated", {
                    detail: data
                })
            );

            return true;

        } catch (error) {

            console.error(
                "Ошибка сохранения AITU Journey:",
                error
            );

            return false;
        }
    }


    /* =====================================================
       DATE
    ===================================================== */

    function getToday() {

        if (
            typeof window.AITU !== "undefined" &&
            typeof AITU.today === "function"
        ) {

            return AITU.today();
        }


        const date =
            new Date();


        const year =
            date.getFullYear();

        const month =
            String(
                date.getMonth() + 1
            ).padStart(2, "0");

        const day =
            String(
                date.getDate()
            ).padStart(2, "0");


        return `${year}-${month}-${day}`;
    }


    /* =====================================================
       HELPERS
    ===================================================== */

    function escapeHTML(value) {

        return String(value ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }


    function generateId() {

        return (
            "task-" +
            Date.now() +
            "-" +
            Math.random()
                .toString(16)
                .slice(2)
        );
    }


    function getTaskDate(task) {

        return String(
            task.date ??
            task.dueDate ??
            task.scheduledDate ??
            ""
        ).slice(0, 10);
    }


    function getTaskTitle(task) {

        return (
            task.title ??
            task.task ??
            task.name ??
            "Задача"
        );
    }


    function getTaskSubject(task) {

        return (
            task.subject ??
            "Другое"
        );
    }


    function getTaskMinutes(task) {

        return Math.max(
            0,
            Number(
                task.minutes ??
                task.duration ??
                0
            ) || 0
        );
    }


    function isTaskCompleted(task) {

        return (
            task.completed === true ||
            task.done === true
        );
    }


    /* =====================================================
       SUBJECT CONFIG
    ===================================================== */

    const subjects = {

        "История Казахстана": {
            icon: "🇰🇿",
            className: "history"
        },

        "Алгебра": {
            icon: "📐",
            className: "math"
        },

        "Информатика": {
            icon: "💻",
            className: "informatics"
        },

        "English": {
            icon: "🇬🇧",
            className: "english"
        },

        "AET": {
            icon: "🎯",
            className: "aet"
        }

    };


    function getSubjectConfig(subject) {

        if (subjects[subject]) {
            return subjects[subject];
        }


        const normalized =
            String(subject)
                .toLowerCase();


        if (
            normalized.includes("истор")
        ) {

            return {
                icon: "🇰🇿",
                className: "history"
            };
        }


        if (
            normalized.includes("алгеб") ||
            normalized.includes("матем")
        ) {

            return {
                icon: "📐",
                className: "math"
            };
        }


        if (
            normalized.includes("информ")
        ) {

            return {
                icon: "💻",
                className: "informatics"
            };
        }


        if (
            normalized.includes("english") ||
            normalized.includes("англ")
        ) {

            return {
                icon: "🇬🇧",
                className: "english"
            };
        }


        if (
            normalized.includes("aet")
        ) {

            return {
                icon: "🎯",
                className: "aet"
            };
        }


        return {
            icon: "📚",
            className: "other"
        };
    }


    /* =====================================================
       TASKS
    ===================================================== */

    function getTodayTasks(data) {

        const today =
            getToday();


        return data.tasks
            .filter(task => {

                return (
                    getTaskDate(task) === today
                );

            })
            .sort((a, b) => {

                const aCompleted =
                    isTaskCompleted(a);

                const bCompleted =
                    isTaskCompleted(b);


                /*
                   Незавершённые задачи сверху.
                */

                if (
                    aCompleted !==
                    bCompleted
                ) {

                    return (
                        aCompleted ? 1 : -1
                    );
                }


                /*
                   Затем по времени создания.
                */

                const aTime =
                    new Date(
                        a.createdAt || 0
                    ).getTime();

                const bTime =
                    new Date(
                        b.createdAt || 0
                    ).getTime();


                return aTime - bTime;
            });
    }


    /* =====================================================
       RENDER TASKS
    ===================================================== */

    function renderTasks(data) {

        if (!tasksContainer) {
            return;
        }


        const todayTasks =
            getTodayTasks(data);


        /*
           Полностью очищаем только визуальный
           контейнер задач.

           localStorage/data НЕ очищаем.
        */

        tasksContainer.innerHTML = "";


        if (!todayTasks.length) {

            const empty =
                document.createElement("div");

            empty.className =
                "empty-tasks";

            empty.id =
                "emptyTasks";


            empty.innerHTML = `
                <span>✓</span>

                <strong>
                    На сегодня задач нет
                </strong>

                <small>
                    Добавь первую задачу с помощью кнопки +
                </small>
            `;


            tasksContainer.appendChild(
                empty
            );


            updateDayProgress(
                data,
                todayTasks
            );

            return;
        }


        todayTasks.forEach(task => {

            const completed =
                isTaskCompleted(task);

            const subject =
                getTaskSubject(task);

            const title =
                getTaskTitle(task);

            const minutes =
                getTaskMinutes(task);

            const config =
                getSubjectConfig(subject);


            const taskElement =
                document.createElement("div");


            taskElement.className =
                "task";


            if (completed) {

                taskElement.classList.add(
                    "completed"
                );
            }


            taskElement.dataset.taskId =
                String(task.id);


            taskElement.dataset.minutes =
                String(minutes);


            taskElement.innerHTML = `

                <button
                    class="task-check"
                    type="button"
                    aria-label="${
                        completed
                            ? "Снять выполнение"
                            : "Отметить выполненным"
                    }"
                >
                    ${
                        completed
                            ? "✓"
                            : ""
                    }
                </button>


                <div class="task-icon ${config.className}">
                    ${config.icon}
                </div>


                <div class="task-info">

                    <strong>
                        ${escapeHTML(title)}
                    </strong>

                    <span>
                        ${escapeHTML(subject)}
                    </span>

                </div>


                <div class="task-time">
                    ${minutes} мин
                </div>

            `;


            const check =
                taskElement.querySelector(
                    ".task-check"
                );


            if (check) {

                check.addEventListener(
                    "click",
                    event => {

                        event.preventDefault();
                        event.stopPropagation();

                        toggleTask(
                            task.id
                        );
                    }
                );
            }


            tasksContainer.appendChild(
                taskElement
            );
        });


        updateDayProgress(
            data,
            todayTasks
        );
    }


    /* =====================================================
       TOGGLE TASK
    ===================================================== */

    function toggleTask(taskId) {

        const data =
            getData();


        const task =
            data.tasks.find(
                item =>
                    String(item.id) ===
                    String(taskId)
            );


        if (!task) {

            console.warn(
                "Задача не найдена:",
                taskId
            );

            return;
        }


        const wasCompleted =
            isTaskCompleted(task);


        /*
           ==========================================
           ЕСЛИ ЗАДАЧА НЕ БЫЛА ВЫПОЛНЕНА
           ==========================================
        */

        if (!wasCompleted) {

            task.completed =
                true;

            task.done =
                true;

            task.completedAt =
                new Date().toISOString();


            if (
                !Array.isArray(
                    data.activities
                )
            ) {

                data.activities = [];
            }


            const taskTitle =
                getTaskTitle(task);

            const taskSubject =
                getTaskSubject(task);

            const taskMinutes =
                getTaskMinutes(task);

            const taskDate =
                getTaskDate(task);


            /*
               Не создаём дубль активности,
               если она уже существует.
            */

            const alreadyExists =
                data.activities.some(
                    activity => {

                        if (
                            activity.taskId &&
                            String(
                                activity.taskId
                            ) ===
                            String(task.id)
                        ) {

                            return true;
                        }


                        return (
                            activity.date ===
                                taskDate &&

                            activity.subject ===
                                taskSubject &&

                            activity.task ===
                                taskTitle
                        );
                    }
                );


            if (!alreadyExists) {

                data.activities.push({

                    id:
                        "activity-" +
                        Date.now() +
                        "-" +
                        Math.random()
                            .toString(16)
                            .slice(2),

                    taskId:
                        task.id ?? null,

                    date:
                        taskDate,

                    subject:
                        taskSubject,

                    task:
                        taskTitle,

                    minutes:
                        taskMinutes,

                    completed:
                        true,

                    createdAt:
                        new Date().toISOString()
                });
            }
        }


        /*
           ==========================================
           ЕСЛИ ЗАДАЧУ СНИМАЕМ С ВЫПОЛНЕНИЯ
           ==========================================

           ВАЖНО:
           Историю activities НЕ удаляем.

           Именно поэтому старые занятия
           не пропадут из аналитики.
        */

        else {

            task.completed =
                false;

            task.done =
                false;
        }


        saveData(data);


        renderAll();
    }


    /* =====================================================
       ADD TASK MODAL
    ===================================================== */

    function openModal() {

        if (!modal) {
            return;
        }


        modal.classList.add(
            "active"
        );


        if (taskMinutes) {

            taskMinutes.value =
                taskMinutes.value ||
                30;
        }


        if (taskTitle) {

            setTimeout(() => {

                taskTitle.focus();

            }, 50);
        }
    }


    function closeTaskModal() {

        if (!modal) {
            return;
        }


        modal.classList.remove(
            "active"
        );
    }


    /* =====================================================
       ADD TASK
    ===================================================== */

    function addTask(event) {

        event.preventDefault();


        if (!taskSubject) {
            return;
        }


        const subject =
            taskSubject.value;


        const title =
            taskTitle
                ? taskTitle.value.trim()
                : "";


        const minutes =
            taskMinutes
                ? Number(
                    taskMinutes.value
                )
                : 0;


        if (!subject) {

            return;
        }


        if (!title) {

            if (taskTitle) {
                taskTitle.focus();
            }

            return;
        }


        if (
            !Number.isFinite(minutes) ||
            minutes <= 0
        ) {

            if (taskMinutes) {
                taskMinutes.focus();
            }

            return;
        }


        const data =
            getData();


        if (!Array.isArray(data.tasks)) {
            data.tasks = [];
        }


        const task = {

            id:
                generateId(),

            date:
                getToday(),

            subject:
                subject,

            title:
                title,

            minutes:
                minutes,

            completed:
                false,

            createdAt:
                new Date().toISOString()
        };


        data.tasks.push(
            task
        );


        /*
           Сохраняем через общий data.js.
           Старые tasks / activities / tests /
           history и остальные данные остаются.
        */

        saveData(data);


        if (taskForm) {
            taskForm.reset();
        }


        if (taskMinutes) {
            taskMinutes.value = 30;
        }


        closeTaskModal();


        renderAll();
    }


    /* =====================================================
       ENT SCORE
    ===================================================== */

    function getEntScore(data) {

        if (
            !Array.isArray(data.tests) ||
            !data.tests.length
        ) {

            return 0;
        }


        /*
           Берём последний пробник ENT.
        */

        const entTests =
            data.tests
                .filter(test => {

                    return (
                        test.isENT === true ||
                        String(
                            test.type || ""
                        ).toUpperCase() ===
                        "ENT"
                    );
                })
                .sort((a, b) => {

                    const aTime =
                        new Date(
                            a.createdAt ||
                            a.date ||
                            0
                        ).getTime();

                    const bTime =
                        new Date(
                            b.createdAt ||
                            b.date ||
                            0
                        ).getTime();

                    return bTime - aTime;
                });


        if (!entTests.length) {
            return 0;
        }


        return Number(
            entTests[0].score
        ) || 0;
    }


    function updateEntScore(data) {

        const score =
            getEntScore(data);


        const percentage =
            Math.min(
                100,
                Math.max(
                    0,
                    score / 140 * 100
                )
            );


        const bigScore =
            document.getElementById(
                "bigEntScore"
            );


        const circleScore =
            document.getElementById(
                "circleScore"
            );


        const scoreProgress =
            document.getElementById(
                "scoreProgress"
            );


        const difference =
            document.getElementById(
                "entDifference"
            );


        if (bigScore) {

            bigScore.textContent =
                score;
        }


        if (circleScore) {

            circleScore.textContent =
                score;
        }


        if (scoreProgress) {

            scoreProgress.style.width =
                `${percentage}%`;
        }


        /*
           Круг ЕНТ
        */

        const circle =
            document.querySelector(
                ".score-circle"
            );


        if (circle) {

            const degrees =
                percentage / 100 * 360;


            circle.style.background =
                `conic-gradient(
                    var(--primary)
                    ${degrees}deg,
                    #eeeef4
                    ${degrees}deg
                )`;
        }


        if (difference) {

            if (score <= 0) {

                difference.textContent =
                    "Начни с первого пробника";

            } else {

                const target =
                    105;

                const gap =
                    target - score;


                if (gap > 0) {

                    difference.textContent =
                        `До цели: ${gap} баллов`;

                } else {

                    difference.textContent =
                        "🎉 Цель 105+ достигнута";
                }
            }
        }
    }


    /* =====================================================
       DAY PROGRESS
    ===================================================== */

    function updateDayProgress(
        data,
        todayTasks
    ) {

        const total =
            todayTasks.length;


        const completed =
            todayTasks.filter(
                task =>
                    isTaskCompleted(task)
            ).length;


        const percent =
            total > 0
                ? Math.round(
                    completed /
                    total *
                    100
                )
                : 0;


        const completedToday =
            document.getElementById(
                "completedToday"
            );


        const progressText =
            document.getElementById(
                "overallProgressText"
            );


        const progressBar =
            document.getElementById(
                "overallProgressBar"
            );


        if (completedToday) {

            completedToday.textContent =
                `${completed} / ${total}`;
        }


        if (progressText) {

            progressText.textContent =
                `${percent}%`;
        }


        if (progressBar) {

            progressBar.style.width =
                `${percent}%`;
        }


        /*
           Учебное время сегодня.

           Берём activities, а не просто
           сумму задач.

           Это позволяет сохранять реальную
           историю занятий.
        */

        const today =
            getToday();


        const todayActivities =
            data.activities.filter(
                activity =>
                    activity.date === today &&
                    activity.completed !== false
            );


        const todayMinutes =
            todayActivities.reduce(
                (
                    sum,
                    activity
                ) => {

                    return (
                        sum +
                        Number(
                            activity.minutes || 0
                        )
                    );
                },
                0
            );


        const studyTime =
            document.getElementById(
                "studyTime"
            );


        if (studyTime) {

            studyTime.textContent =
                `${todayMinutes} мин`;
        }
    }


    /* =====================================================
       TOTAL COMPLETED
    ===================================================== */

    function updateTotalCompleted(data) {

        const totalCompleted =
            data.tasks.filter(
                task =>
                    isTaskCompleted(task)
            ).length;


        const element =
            document.getElementById(
                "totalCompleted"
            );


        if (element) {

            element.textContent =
                totalCompleted;
        }
    }


    /* =====================================================
       STREAK
    ===================================================== */

    function updateStreak(data) {

        const element =
            document.getElementById(
                "streak"
            );


        if (!element) {
            return;
        }


        /*
           Используем activities,
           потому что именно они являются
           фактической историей занятий.
        */

        const dates =
            new Set();


        data.activities.forEach(
            activity => {

                if (
                    activity.completed !== false &&
                    activity.date
                ) {

                    dates.add(
                        String(
                            activity.date
                        ).slice(0, 10)
                    );
                }
            }
        );


        let streak =
            0;


        const cursor =
            new Date();


        while (true) {

            const year =
                cursor.getFullYear();

            const month =
                String(
                    cursor.getMonth() + 1
                ).padStart(2, "0");

            const day =
                String(
                    cursor.getDate()
                ).padStart(2, "0");


            const dateString =
                `${year}-${month}-${day}`;


            if (!dates.has(dateString)) {
                break;
            }


            streak++;


            cursor.setDate(
                cursor.getDate() - 1
            );
        }


        element.textContent =
            `${streak} ${
                streak === 1
                    ? "день"
                    : "дней"
            }`;
    }


    /* =====================================================
       SUBJECT PROGRESS
    ===================================================== */

    function calculateSubjectProgress(
        data,
        subject
    ) {

        /*
           Прогресс строится по выполненным
           задачам данного предмета.

           Если задач пока нет — 0%.
        */

        const tasks =
            data.tasks.filter(
                task =>
                    String(
                        getTaskSubject(task)
                    ).toLowerCase() ===
                    String(subject).toLowerCase()
            );


        if (!tasks.length) {
            return 0;
        }


        const completed =
            tasks.filter(
                task =>
                    isTaskCompleted(task)
            ).length;


        return Math.round(
            completed /
            tasks.length *
            100
        );
    }


    function setSubjectProgress(
        progressId,
        barId,
        percent
    ) {

        const text =
            document.getElementById(
                progressId
            );


        const bar =
            document.getElementById(
                barId
            );


        if (text) {

            text.textContent =
                `${percent}%`;
        }


        if (bar) {

            bar.style.width =
                `${percent}%`;
        }
    }


    function updateSubjectProgress(data) {

        setSubjectProgress(
            "historyProgress",
            "historyBar",
            calculateSubjectProgress(
                data,
                "История Казахстана"
            )
        );


        setSubjectProgress(
            "algebraProgress",
            "algebraBar",
            calculateSubjectProgress(
                data,
                "Алгебра"
            )
        );


        setSubjectProgress(
            "informaticsProgress",
            "informaticsBar",
            calculateSubjectProgress(
                data,
                "Информатика"
            )
        );


        setSubjectProgress(
            "englishProgress",
            "englishBar",
            calculateSubjectProgress(
                data,
                "English"
            )
        );


        setSubjectProgress(
            "aetProgress",
            "aetBar",
            calculateSubjectProgress(
                data,
                "AET"
            )
        );
    }


    /* =====================================================
       CURRENT DATE
    ===================================================== */

    function updateCurrentDate() {

        const element =
            document.getElementById(
                "currentDate"
            );


        if (!element) {
            return;
        }


        const date =
            new Date();


        element.textContent =
            date.toLocaleDateString(
                "ru-RU",
                {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric"
                }
            );
    }


    /* =====================================================
       RENDER ALL
    ===================================================== */

    function renderAll() {

        const data =
            getData();


        updateCurrentDate();


        const todayTasks =
            getTodayTasks(data);


        renderTasks(
            data
        );


        updateDayProgress(
            data,
            todayTasks
        );


        updateTotalCompleted(
            data
        );


        updateStreak(
            data
        );


        updateEntScore(
            data
        );


        updateSubjectProgress(
            data
        );
    }


    /* =====================================================
       EVENTS
    ===================================================== */

    if (addTaskBtn) {

        addTaskBtn.addEventListener(
            "click",
            openModal
        );
    }


    if (closeModal) {

        closeModal.addEventListener(
            "click",
            closeTaskModal
        );
    }


    if (modal) {

        modal.addEventListener(
            "click",
            event => {

                if (
                    event.target ===
                    modal
                ) {

                    closeTaskModal();
                }
            }
        );
    }


    if (taskForm) {

        taskForm.addEventListener(
            "submit",
            addTask
        );
    }


    /*
       Закрытие через Escape
    */

    document.addEventListener(
        "keydown",
        event => {

            if (
                event.key === "Escape" &&
                modal &&
                modal.classList.contains(
                    "active"
                )
            ) {

                closeTaskModal();
            }
        }
    );


    /*
       Если данные изменились
       на этой странице или другой странице
       приложения — обновляем dashboard.
    */

    window.addEventListener(
        "aituDataUpdated",
        () => {

            renderAll();
        }
    );


    /*
       Если пользователь открыл несколько
       вкладок сайта, изменения тоже
       подтягиваются автоматически.
    */

    window.addEventListener(
        "storage",
        event => {

            if (
                event.key ===
                "aituJourneyData"
            ) {

                renderAll();
            }
        }
    );


/* =====================================================
   INITIAL RENDER
===================================================== */

// Сначала дожидаемся загрузки данных из Supabase,
// затем отображаем главную страницу.
Promise.resolve(window.AITU?.ready)
    .then(() => {
        renderAll();
        console.log("AITU Journey: главная страница загружена");
    })
    .catch(error => {
        console.error(
            "Ошибка загрузки данных:",
            error
        );

        // Если облако недоступно, показываем
        // сохранённые на устройстве данные.
        renderAll();
    });

});