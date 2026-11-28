/* =========================================================
   AITU JOURNEY — PREPARATION
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    "use strict";


    /* =====================================================
       ELEMENTS
    ====================================================== */

    const addTaskButton =
        document.getElementById("addTaskButton");

    const taskModal =
        document.getElementById("taskModal");

    const closeModalButton =
        document.getElementById("closeModal");

    const taskForm =
        document.getElementById("taskForm");

    const taskSubject =
        document.getElementById("taskSubject");

    const taskTitle =
        document.getElementById("taskTitle");

    const taskMinutes =
        document.getElementById("taskMinutes");

    const taskDate =
        document.getElementById("taskDate");

    const taskFormError =
        document.getElementById("taskFormError");

    const taskList =
        document.getElementById("taskList");

    const weekCalendar =
        document.getElementById("weekCalendar");


    /* =====================================================
       STATE
    ====================================================== */

    let currentWeekDate = new Date();


    /* =====================================================
       HELPERS
    ====================================================== */

    function pad(number) {

        return String(number).padStart(2, "0");

    }


    function dateToString(date) {

        return [
            date.getFullYear(),
            pad(date.getMonth() + 1),
            pad(date.getDate())
        ].join("-");

    }


    function getToday() {

        return dateToString(new Date());

    }


    function parseDate(value) {

        const parts =
            value.split("-").map(Number);

        return new Date(
            parts[0],
            parts[1] - 1,
            parts[2]
        );

    }


    function escapeHtml(value) {

        return String(value ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");

    }


    function getData() {

        if (
            typeof window.AITU === "undefined" ||
            typeof AITU.getData !== "function"
        ) {

            console.error(
                "AITU data layer не найден."
            );

            return {
                tasks: [],
                activities: [],
                subjects: {}
            };

        }


        const data = AITU.getData() || {};

        data.tasks =
            Array.isArray(data.tasks)
                ? data.tasks
                : [];

        data.activities =
            Array.isArray(data.activities)
                ? data.activities
                : [];

        return data;

    }


    function saveData(data) {

        if (
            typeof window.AITU !== "undefined" &&
            typeof AITU.save === "function"
        ) {

            AITU.save(data);

        }

    }


    function generateId(prefix) {

        return (
            prefix +
            "_" +
            Date.now() +
            "_" +
            Math.random()
                .toString(36)
                .slice(2, 8)
        );

    }


    /* =====================================================
       SUBJECTS
    ====================================================== */

    const subjects = {

        history: {
            name: "История Казахстана",
            short: "История",
            icon: "▤",
            className: "history",
            progress: 68
        },

        algebra: {
            name: "Алгебра",
            short: "Алгебра",
            icon: "∑",
            className: "algebra",
            progress: 74
        },

        informatics: {
            name: "Информатика",
            short: "Информатика",
            icon: "</>",
            className: "informatics",
            progress: 61
        },

        english: {
            name: "English",
            short: "English",
            icon: "A",
            className: "english",
            progress: 39
        },

        aet: {
            name: "AET",
            short: "AET",
            icon: "↗",
            className: "aet",
            progress: 21
        }

    };


    /* =====================================================
       DATE
    ====================================================== */

    function renderCurrentDate() {

        const element =
            document.getElementById("currentDate");

        if (!element) return;


        const now = new Date();

        element.textContent =
            now.toLocaleDateString(
                "ru-RU",
                {
                    day: "numeric",
                    month: "long",
                    year: "numeric"
                }
            );

    }


    /* =====================================================
       MODAL
    ====================================================== */

    function openModal() {

        if (!taskModal) return;


        taskModal.classList.add("open");

        taskModal.setAttribute(
            "aria-hidden",
            "false"
        );


        taskDate.value = getToday();

        taskFormError.textContent = "";

        setTimeout(() => {

            taskTitle.focus();

        }, 100);

    }


    function closeModal() {

        if (!taskModal) return;


        taskModal.classList.remove("open");

        taskModal.setAttribute(
            "aria-hidden",
            "true"
        );


        taskFormError.textContent = "";

    }


    /* =====================================================
       TASK CREATION
    ====================================================== */

    function addTask(event) {

        event.preventDefault();


        const subject =
            taskSubject.value;

        const title =
            taskTitle.value.trim();

        const minutes =
            Number(taskMinutes.value);

        const date =
            taskDate.value;


        if (!subject) {

            taskFormError.textContent =
                "Выбери предмет.";

            return;

        }


        if (!title) {

            taskFormError.textContent =
                "Введите название задачи.";

            taskTitle.focus();

            return;

        }


        if (
            !Number.isFinite(minutes) ||
            minutes < 5 ||
            minutes > 600
        ) {

            taskFormError.textContent =
                "Время должно быть от 5 до 600 минут.";

            taskMinutes.focus();

            return;

        }


        if (!date) {

            taskFormError.textContent =
                "Выбери дату.";

            return;

        }


        const data =
            getData();


        if (!Array.isArray(data.tasks)) {

            data.tasks = [];

        }


        const newTask = {

            id:
                generateId("task"),

            date,

            subject,

            title,

            minutes,

            completed: false

        };


        data.tasks.push(newTask);


        saveData(data);


        taskForm.reset();

        taskDate.value =
            getToday();

        closeModal();

        renderAll();

    }


    /* =====================================================
       COMPLETE TASK
    ====================================================== */

    function toggleTask(taskId) {

        const data =
            getData();


        const task =
            data.tasks.find(
                item => item.id === taskId
            );


        if (!task) return;


        task.completed =
            !Boolean(task.completed);


        if (task.completed) {

            if (!Array.isArray(data.activities)) {

                data.activities = [];

            }


            const alreadyRecorded =
                data.activities.some(
                    activity =>
                        activity.taskId === task.id
                );


            if (!alreadyRecorded) {

                data.activities.push({

                    id:
                        generateId("activity"),

                    taskId:
                        task.id,

                    date:
                        task.date,

                    subject:
                        task.subject,

                    task:
                        task.title,

                    minutes:
                        Number(task.minutes) || 0,

                    completed:
                        true

                });

            }

        }
        else {

            data.activities =
                data.activities.filter(
                    activity =>
                        activity.taskId !== task.id
                );

        }


        saveData(data);

        renderAll();

    }


    /* =====================================================
       DELETE TASK
    ====================================================== */

    function deleteTask(taskId) {

        const data =
            getData();


        const task =
            data.tasks.find(
                item => item.id === taskId
            );


        if (!task) return;


        const confirmed =
            window.confirm(
                "Удалить эту задачу?"
            );


        if (!confirmed) return;


        data.tasks =
            data.tasks.filter(
                item => item.id !== taskId
            );


        data.activities =
            data.activities.filter(
                activity =>
                    activity.taskId !== taskId
            );


        saveData(data);

        renderAll();

    }


    /* =====================================================
       TASKS FOR DATE
    ====================================================== */

    function getTasksForDate(date) {

        const data =
            getData();


        return data.tasks
            .filter(
                task =>
                    task.date === date
            )
            .sort(
                (a, b) => {

                    if (
                        Boolean(a.completed) !==
                        Boolean(b.completed)
                    ) {

                        return a.completed ? 1 : -1;

                    }

                    return String(a.title)
                        .localeCompare(
                            String(b.title),
                            "ru"
                        );

                }
            );

    }


    /* =====================================================
       RENDER TASKS
    ====================================================== */

    function renderTasks() {

        if (!taskList) return;


        const today =
            getToday();


        const tasks =
            getTasksForDate(today);


        if (tasks.length === 0) {

            taskList.innerHTML = `

                <div class="empty-tasks">

                    <strong>
                        На сегодня задач нет
                    </strong>

                    <span>
                        Добавь первую задачу через кнопку выше.
                    </span>

                </div>

            `;

            return;

        }


        taskList.innerHTML =
            tasks.map(task => {

                const subject =
                    subjects[task.subject];


                const subjectName =
                    subject
                        ? subject.name
                        : task.subject;


                return `

                    <div
                        class="prep-task ${
                            task.completed
                                ? "completed"
                                : ""
                        }"
                    >

                        <button
                            type="button"
                            class="task-check"
                            data-task-id="${escapeHtml(task.id)}"
                            aria-label="${
                                task.completed
                                    ? "Отменить выполнение"
                                    : "Отметить выполненной"
                            }"
                        >
                            ${
                                task.completed
                                    ? "✓"
                                    : ""
                            }
                        </button>


                        <div class="task-content">

                            <div class="task-subject">
                                ${escapeHtml(subjectName)}
                            </div>

                            <div class="task-title">
                                ${escapeHtml(task.title)}
                            </div>

                        </div>


                        <div class="task-time">
                            ${Number(task.minutes) || 0} мин
                        </div>

                    </div>

                `;

            }).join("");


        taskList
            .querySelectorAll(".task-check")
            .forEach(button => {

                button.addEventListener(
                    "click",
                    () => {

                        toggleTask(
                            button.dataset.taskId
                        );

                    }
                );

            });

    }


    /* =====================================================
       TODAY STATISTICS
    ====================================================== */

    function getActivitiesForDate(date) {

        const data =
            getData();


        return data.activities.filter(
            activity =>
                activity.date === date &&
                activity.completed !== false
        );

    }


    function renderTodayStats() {

        const today =
            getToday();


        const tasks =
            getTasksForDate(today);


        const completed =
            tasks.filter(
                task => task.completed
            ).length;


        const minutes =
            tasks
                .filter(
                    task => task.completed
                )
                .reduce(
                    (sum, task) =>
                        sum +
                        (Number(task.minutes) || 0),
                    0
                );


        const progress =
            document.getElementById(
                "todayProgress"
            );


        const progressText =
            document.getElementById(
                "todayProgressText"
            );


        const todayMinutes =
            document.getElementById(
                "todayMinutes"
            );


        const percent =
            document.getElementById(
                "dayProgressPercent"
            );


        const progressBar =
            document.getElementById(
                "dayProgressBar"
            );


        if (progress) {

            progress.textContent =
                `${completed} / ${tasks.length}`;

        }


        if (progressText) {

            progressText.textContent =
                tasks.length === 0
                    ? "задач на сегодня"
                    : "задач выполнено";

        }


        if (todayMinutes) {

            todayMinutes.textContent =
                minutes;

        }


        const completion =
            tasks.length
                ? Math.round(
                    completed /
                    tasks.length *
                    100
                )
                : 0;


        if (percent) {

            percent.textContent =
                `${completion}%`;

        }


        if (progressBar) {

            progressBar.style.width =
                `${completion}%`;

        }

    }


    /* =====================================================
       WEEK MINUTES
    ====================================================== */

    function getStartOfWeek(date) {

        const result =
            new Date(date);

        const day =
            result.getDay();


        const difference =
            day === 0
                ? -6
                : 1 - day;


        result.setDate(
            result.getDate() + difference
        );


        result.setHours(
            0,
            0,
            0,
            0
        );


        return result;

    }


    function calculateWeekMinutes(
        startDate
    ) {

        const data =
            getData();


        const start =
            new Date(startDate);


        const end =
            new Date(start);


        end.setDate(
            end.getDate() + 7
        );


        return data.activities
            .filter(activity => {

                if (
                    activity.completed === false
                ) {

                    return false;

                }


                const date =
                    parseDate(activity.date);


                return (
                    date >= start &&
                    date < end
                );

            })
            .reduce(
                (sum, activity) =>
                    sum +
                    (Number(activity.minutes) || 0),
                0
            );

    }


    /* =====================================================
       STREAK
    ====================================================== */

    function calculateStreak() {

        const data =
            getData();


        const dates =
            new Set();


        data.activities.forEach(
            activity => {

                if (
                    activity.completed !== false &&
                    activity.date
                ) {

                    dates.add(
                        activity.date
                    );

                }

            }
        );


        let streak = 0;

        const cursor =
            new Date();


        while (true) {

            const date =
                dateToString(cursor);


            if (!dates.has(date)) {

                break;

            }


            streak++;


            cursor.setDate(
                cursor.getDate() - 1
            );

        }


        return streak;

    }


    function renderWeeklyStats() {

        const start =
            getStartOfWeek(
                new Date()
            );


        const minutes =
            calculateWeekMinutes(
                start
            );


        const weekMinutes =
            document.getElementById(
                "weekMinutes"
            );


        const streak =
            document.getElementById(
                "streak"
            );


        if (weekMinutes) {

            weekMinutes.textContent =
                minutes;

        }


        if (streak) {

            streak.textContent =
                calculateStreak();

        }

    }


    /* =====================================================
       WEEK CALENDAR
    ====================================================== */

    function renderWeekCalendar() {

        if (!weekCalendar) return;


        const start =
            getStartOfWeek(
                currentWeekDate
            );


        const today =
            getToday();


        const names = [
            "ПН",
            "ВТ",
            "СР",
            "ЧТ",
            "ПТ",
            "СБ",
            "ВС"
        ];


        let html = "";


        for (
            let index = 0;
            index < 7;
            index++
        ) {

            const date =
                new Date(start);


            date.setDate(
                start.getDate() + index
            );


            const dateString =
                dateToString(date);


            const tasks =
                getTasksForDate(
                    dateString
                );


            const completed =
                tasks.filter(
                    task =>
                        task.completed
                ).length;


            const isToday =
                dateString === today;


            const classes =
                [
                    "week-day",
                    isToday
                        ? "today"
                        : ""
                ]
                .filter(Boolean)
                .join(" ");


            html += `

                <div
                    class="${classes}"
                    data-date="${dateString}"
                >

                    <div class="week-day-name">
                        ${names[index]}
                    </div>

                    <div class="week-day-number">
                        ${date.getDate()}
                    </div>

                    <div class="week-day-info">
                        ${
                            tasks.length
                                ? `${completed}/${tasks.length} задач`
                                : "нет задач"
                        }
                    </div>

                </div>

            `;

        }


        weekCalendar.innerHTML =
            html;


        weekCalendar
            .querySelectorAll(".week-day")
            .forEach(day => {

                day.addEventListener(
                    "click",
                    () => {

                        const selectedDate =
                            day.dataset.date;


                        taskDate.value =
                            selectedDate;


                        openModal();

                    }
                );

            });

    }


    /* =====================================================
       SUBJECT PROGRESS
    ====================================================== */

    function renderSubjects() {

        const container =
            document.getElementById(
                "subjectsGrid"
            );


        if (!container) return;


        container.innerHTML =
            Object.entries(subjects)
                .map(
                    ([key, subject]) => {

                        return `

                            <div class="prep-subject">

                                <div class="prep-subject-top">

                                    <div
                                        class="prep-subject-icon"
                                        style="
                                            background:
                                                ${
                                                    key === "english"
                                                        ? "#f1efff"
                                                        : key === "history"
                                                        ? "#fff4e5"
                                                        : key === "algebra"
                                                        ? "#edf4ff"
                                                        : key === "informatics"
                                                        ? "#eaf9f2"
                                                        : "#f4efff"
                                                };

                                            color:
                                                ${
                                                    key === "english"
                                                        ? "#635bff"
                                                        : key === "history"
                                                        ? "#f5a623"
                                                        : key === "algebra"
                                                        ? "#4c8dff"
                                                        : key === "informatics"
                                                        ? "#31b77a"
                                                        : "#8a63d2"
                                                };
                                        "
                                    >
                                        ${subject.icon}
                                    </div>

                                    <span
                                        class="prep-subject-percent"
                                    >
                                        ${subject.progress}%
                                    </span>

                                </div>


                                <div class="prep-subject-name">
                                    ${escapeHtml(subject.name)}
                                </div>


                                <div class="prep-subject-progress">

                                    <div
                                        style="
                                            width: ${subject.progress}%;
                                        "
                                    ></div>

                                </div>

                            </div>

                        `;

                    }
                )
                .join("");

    }


    /* =====================================================
       WEEKLY GOAL
    ====================================================== */

    function renderWeeklyGoal() {

        const start =
            getStartOfWeek(
                new Date()
            );


        const minutes =
            calculateWeekMinutes(
                start
            );


        const goal =
            420;


        const percent =
            Math.min(
                Math.round(
                    minutes / goal * 100
                ),
                100
            );


        const current =
            document.getElementById(
                "weeklyGoalCurrent"
            );


        const bar =
            document.getElementById(
                "weeklyGoalBar"
            );


        if (current) {

            current.textContent =
                minutes;

        }


        if (bar) {

            bar.style.width =
                `${percent}%`;

        }

    }


    /* =====================================================
       WEEK NAVIGATION
    ====================================================== */

    const previousWeek =
        document.getElementById(
            "previousWeek"
        );


    const nextWeek =
        document.getElementById(
            "nextWeek"
        );


    if (previousWeek) {

        previousWeek.addEventListener(
            "click",
            () => {

                currentWeekDate.setDate(
                    currentWeekDate.getDate() - 7
                );

                renderWeekCalendar();

            }
        );

    }


    if (nextWeek) {

        nextWeek.addEventListener(
            "click",
            () => {

                currentWeekDate.setDate(
                    currentWeekDate.getDate() + 7
                );

                renderWeekCalendar();

            }
        );

    }


    /* =====================================================
       MODAL EVENTS
    ====================================================== */

    if (addTaskButton) {

        addTaskButton.addEventListener(
            "click",
            openModal
        );

    }


    if (closeModalButton) {

        closeModalButton.addEventListener(
            "click",
            closeModal
        );

    }


    if (taskForm) {

        taskForm.addEventListener(
            "submit",
            addTask
        );

    }


    if (taskModal) {

        taskModal.addEventListener(
            "click",
            event => {

                if (
                    event.target === taskModal
                ) {

                    closeModal();

                }

            }
        );

    }


    document.addEventListener(
        "keydown",
        event => {

            if (
                event.key === "Escape" &&
                taskModal.classList.contains("open")
            ) {

                closeModal();

            }

        }
    );


    /* =====================================================
       CROSS-PAGE SYNC
    ====================================================== */

    window.addEventListener(
        "storage",
        event => {

            if (
                event.key === "aituJourneyData"
            ) {

                renderAll();

            }

        }
    );


    window.addEventListener(
        "aituDataUpdated",
        () => {

            renderAll();

        }
    );


    /* =====================================================
       RENDER ALL
    ====================================================== */

    function renderAll() {

        renderCurrentDate();

        renderTasks();

        renderTodayStats();

        renderWeeklyStats();

        renderWeekCalendar();

        renderSubjects();

        renderWeeklyGoal();

    }


    /* =====================================================
       INIT
    ====================================================== */

    if (taskDate) {

        taskDate.value =
            getToday();

    }


    renderAll();

});