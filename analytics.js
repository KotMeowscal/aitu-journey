/* =========================================================
   AITU JOURNEY — АНАЛИТИКА
   ЕДИНАЯ СИСТЕМА ДАННЫХ
   ========================================================= */


/* ---------------------------------------------------------
   ПРЕДМЕТЫ
   --------------------------------------------------------- */

const SUBJECTS = [

    {
        key: "english",
        name: "English",
        short: "EN"
    },

    {
        key: "history",
        name: "История Казахстана",
        short: "KZ"
    },

    {
        key: "algebra",
        name: "Алгебра",
        short: "MA"
    },

    {
        key: "informatics",
        name: "Информатика",
        short: "IT"
    },

    {
        key: "aet",
        name: "AET",
        short: "AE"
    }

];


/* ---------------------------------------------------------
   СОСТОЯНИЕ
   --------------------------------------------------------- */

let currentMonth = new Date();

currentMonth.setDate(1);


let selectedDate = new Date();

selectedDate.setHours(
    0,
    0,
    0,
    0
);


let currentEntPeriod = "all";


/* ---------------------------------------------------------
   ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
   --------------------------------------------------------- */

function pad(number) {

    return String(number)
        .padStart(2, "0");
}


function dateKey(date) {

    return (

        `${date.getFullYear()}-` +

        `${pad(date.getMonth() + 1)}-` +

        `${pad(date.getDate())}`

    );
}


function parseDate(value) {

    if (!value) return null;

    const date =
        new Date(
            `${value}T00:00:00`
        );

    return Number.isNaN(
        date.getTime()
    )
        ? null
        : date;
}


function formatMinutes(minutes) {

    minutes =
        Math.round(
            Number(minutes) || 0
        );

    const hours =
        Math.floor(
            minutes / 60
        );

    const mins =
        minutes % 60;


    if (hours && mins) {

        return `${hours} ч ${mins} мин`;

    }


    if (hours) {

        return `${hours} ч`;

    }


    return `${mins} мин`;
}


function pluralize(
    number,
    one,
    few,
    many
) {

    const mod10 =
        number % 10;

    const mod100 =
        number % 100;


    if (
        mod10 === 1 &&
        mod100 !== 11
    ) {

        return one;

    }


    if (
        mod10 >= 2 &&
        mod10 <= 4 &&
        !(
            mod100 >= 12 &&
            mod100 <= 14
        )
    ) {

        return few;

    }


    return many;
}


/* ---------------------------------------------------------
   ПОЛУЧЕНИЕ ДАННЫХ
   --------------------------------------------------------- */

function getData() {

    if (!window.AITU) {

        console.error(
            "AITU Journey: data.js не подключён."
        );

        return {
            activities: [],
            tasks: [],
            tests: [],
            errors: []
        };
    }


    return AITU.getData();
}


/* ---------------------------------------------------------
   АКТИВНОСТИ
   --------------------------------------------------------- */

function collectActivities() {

    const data =
        getData();

    const activities =
        Array.isArray(data.activities)

            ? data.activities

            : [];


    return activities
        .filter(
            item =>
                item &&
                item.date &&
                Number(item.minutes) > 0
        )
        .map(
            item => ({

                id: item.id,

                date:
                    String(
                        item.date
                    ).slice(0, 10),

                subject:
                    item.subject ||
                    "Другое",

                task:
                    item.task ||
                    "Занятие",

                minutes:
                    Number(
                        item.minutes
                    ) || 0,

                completed:
                    item.completed !== false

            })
        );
}


function getActivitiesByDate() {

    const map = {};

    collectActivities()
        .forEach(
            item => {

                if (!map[item.date]) {

                    map[item.date] = [];

                }

                map[item.date].push(
                    item
                );

            }
        );

    return map;
}


function totalMinutes(items) {

    return items.reduce(

        (
            sum,
            item
        ) =>

            sum +
            Number(
                item.minutes || 0
            ),

        0
    );
}


/* ---------------------------------------------------------
   ENT
   --------------------------------------------------------- */

function getEntScores() {

    const data =
        getData();

    const tests =
        Array.isArray(data.tests)

            ? data.tests

            : [];


    return tests

        .filter(
            test => {

                const type =
                    String(
                        test.type ||
                        ""
                    ).toUpperCase();


                return (

                    test.isENT === true ||

                    type === "ENT" ||

                    type === "ЕНТ"

                );

            }
        )

        .map(
            test => ({

                id:
                    test.id,

                date:
                    String(
                        test.date ||
                        ""
                    ).slice(0, 10),

                score:
                    Number(
                        test.score
                    ) || 0,

                name:
                    test.name ||
                    "Пробник"

            })
        )

        .filter(
            test =>
                test.score >= 0 &&
                test.date
        )

        .sort(
            (a, b) =>
                a.date.localeCompare(
                    b.date
                )
        );
}


/* ---------------------------------------------------------
   КАРТОЧКИ ENT
   --------------------------------------------------------- */

function updateEntCards() {

    const scores =
        getEntScores();


    const averageElement =
        document.getElementById(
            "averageEnt"
        );

    const bestElement =
        document.getElementById(
            "bestEnt"
        );

    const lastElement =
        document.getElementById(
            "lastEnt"
        );

    const distanceElement =
        document.getElementById(
            "distanceEnt"
        );

    const averageHint =
        document.getElementById(
            "averageEntHint"
        );

    const distanceHint =
        document.getElementById(
            "distanceEntHint"
        );


    if (!scores.length) {

        averageElement.textContent =
            "—";

        bestElement.textContent =
            "—";

        lastElement.textContent =
            "—";

        distanceElement.textContent =
            "—";

        averageHint.textContent =
            "Добавь первый пробник";

        distanceHint.textContent =
            "цель: 105+";

        return;
    }


    const values =
        scores.map(
            item =>
                item.score
        );


    const average =
        Math.round(

            values.reduce(
                (sum, value) =>
                    sum + value,
                0
            )
            /
            values.length

        );


    const best =
        Math.max(
            ...values
        );


    const last =
        scores[
            scores.length - 1
        ].score;


    const target =
        Number(
            getData()
                .goals
                ?.entTarget
        ) || 105;


    const distance =
        Math.max(
            0,
            target - last
        );


    averageElement.textContent =
        average;

    bestElement.textContent =
        best;

    lastElement.textContent =
        last;


    distanceElement.textContent =

        distance > 0

            ? `-${distance}`

            : `${target}+`;


    averageHint.textContent =

        `${scores.length} ${
            pluralize(
                scores.length,
                "результат",
                "результата",
                "результатов"
            )
        }`;


    distanceHint.textContent =

        distance > 0

            ? `баллов до цели ${target}+`

            : "цель достигнута";
}


/* ---------------------------------------------------------
   ГРАФИК ENT
   --------------------------------------------------------- */

function drawEntChart() {

    const container =
        document.getElementById(
            "entChart"
        );


    let scores =
        getEntScores();


    if (
        currentEntPeriod !==
        "all"
    ) {

        scores =
            scores.slice(
                -Number(
                    currentEntPeriod
                )
            );
    }


    if (!scores.length) {

        container.innerHTML = `

            <div class="chart-empty">

                Результатов пока нет

            </div>

        `;

        return;
    }


    const width = 760;

    const height = 190;

    const paddingX = 18;

    const paddingY = 18;


    const target =
        Number(
            getData()
                .goals
                ?.entTarget
        ) || 105;


    const values =
        scores.map(
            item =>
                item.score
        );


    const min =
        Math.max(
            0,
            Math.min(
                ...values
            ) - 10
        );


    const max =
        Math.min(

            140,

            Math.max(
                target,
                Math.max(
                    ...values
                ) + 5
            )

        );


    function x(index) {

        return (

            paddingX +

            (
                index *
                (
                    width -
                    paddingX * 2
                )
            )
            /
            Math.max(
                1,
                scores.length - 1
            )

        );
    }


    function y(value) {

        return (

            height -
            paddingY -

            (
                (
                    value - min
                )
                /
                Math.max(
                    1,
                    max - min
                )
            )
            *
            (
                height -
                paddingY * 2
            )

        );
    }


    const points =
        scores

            .map(
                (item, index) =>

                    `${x(index)},${y(item.score)}`
            )

            .join(" ");


    const targetY =
        y(target);


    const dots =
        scores

            .map(
                (item, index) => `

                    <circle
                        cx="${x(index)}"
                        cy="${y(item.score)}"
                        r="4.5"
                        fill="white"
                        stroke="var(--primary)"
                        stroke-width="3"
                    ></circle>

                    <text
                        x="${x(index)}"
                        y="${y(item.score) - 11}"
                        text-anchor="middle"
                        font-size="10"
                        font-weight="700"
                        fill="var(--text)"
                    >
                        ${item.score}
                    </text>

                `
            )

            .join("");


    const labels =
        scores

            .map(
                (item, index) => {

                    const date =
                        parseDate(
                            item.date
                        );


                    const label =
                        date

                            ? new Intl.DateTimeFormat(
                                "ru-RU",
                                {
                                    day: "numeric",
                                    month: "short"
                                }
                            ).format(date)

                            : "";


                    return `

                        <text
                            x="${x(index)}"
                            y="${height - 3}"
                            text-anchor="middle"
                            font-size="8"
                            fill="var(--muted)"
                        >
                            ${label}
                        </text>

                    `;
                }
            )

            .join("");


    container.innerHTML = `

        <svg
            viewBox="0 0 ${width} ${height}"
            preserveAspectRatio="none"
            aria-label="График результатов ENT"
        >

            <line
                x1="${paddingX}"
                x2="${width - paddingX}"
                y1="${targetY}"
                y2="${targetY}"
                stroke="#d7d4ff"
                stroke-width="1"
                stroke-dasharray="5 5"
            ></line>

            <text
                x="${width - paddingX}"
                y="${targetY - 5}"
                text-anchor="end"
                font-size="8"
                fill="var(--primary)"
            >
                ${target}+
            </text>

            <polyline
                points="${points}"
                fill="none"
                stroke="var(--primary)"
                stroke-width="3"
                stroke-linecap="round"
                stroke-linejoin="round"
            ></polyline>

            ${dots}

            ${labels}

        </svg>

    `;
}


/* ---------------------------------------------------------
   ПРЕДМЕТЫ
   --------------------------------------------------------- */

function getSubjectKey(
    subject
) {

    const raw =
        String(
            subject || ""
        ).toLowerCase();


    if (
        raw.includes("english") ||
        raw.includes("англ")
    ) {

        return "english";
    }


    if (
        raw.includes("history") ||
        raw.includes("истор")
    ) {

        return "history";
    }


    if (
        raw.includes("algebra") ||
        raw.includes("алгеб") ||
        raw.includes("матем")
    ) {

        return "algebra";
    }


    if (
        raw.includes("informatics") ||
        raw.includes("информ")
    ) {

        return "informatics";
    }


    if (
        raw.includes("aet")
    ) {

        return "aet";
    }


    return null;
}


function renderSubjectBars() {

    const activities =
        collectActivities();


    const totals = {};


    SUBJECTS.forEach(
        subject => {

            totals[
                subject.key
            ] = 0;

        }
    );


    activities.forEach(
        activity => {

            const key =
                getSubjectKey(
                    activity.subject
                );


            if (key) {

                totals[key] +=
                    Number(
                        activity.minutes
                    ) || 0;

            }

        }
    );


    const hasData =
        Object.values(
            totals
        ).some(
            value =>
                value > 0
        );


    const container =
        document.getElementById(
            "subjectBars"
        );


    if (!hasData) {

        container.innerHTML = `

            <div class="chart-empty">

                Пока нет учебной активности

            </div>

        `;

        return;
    }


    const max =
        Math.max(
            ...Object.values(
                totals
            ),
            1
        );


    container.innerHTML =

        SUBJECTS.map(
            subject => {

                const value =
                    totals[
                        subject.key
                    ];


                const width =
                    (
                        value /
                        max
                    ) * 100;


                return `

                    <div class="subject-row">

                        <div class="subject-row-head">

                            <span>
                                ${subject.name}
                            </span>

                            <b>
                                ${formatMinutes(value)}
                            </b>

                        </div>

                        <div class="subject-track">

                            <div
                                class="subject-fill"
                                style="width:${Math.min(
                                    100,
                                    width
                                )}%"
                            ></div>

                        </div>

                    </div>

                `;

            }
        ).join("");
}


/* ---------------------------------------------------------
   НЕДЕЛЯ
   --------------------------------------------------------- */

function calculateWeekMinutes() {

    if (!window.AITU) {
        return 0;
    }


    const today =
        new Date();


    today.setHours(
        23,
        59,
        59,
        999
    );


    const start =
        new Date(
            today
        );


    start.setDate(
        start.getDate() - 6
    );


    start.setHours(
        0,
        0,
        0,
        0
    );


    return AITU.getMinutesBetween(

        dateKey(start),

        dateKey(today)

    );
}


/* ---------------------------------------------------------
   СЕРИЯ
   --------------------------------------------------------- */

function calculateStreak() {

    return AITU.getStreak();
}


/* ---------------------------------------------------------
   ОБНОВЛЕНИЕ СТАТИСТИКИ
   --------------------------------------------------------- */

function updateActivityStats() {

    const week =
        calculateWeekMinutes();


    const streak =
        calculateStreak();


    const weeklyGoal =
        Number(
            getData()
                .goals
                ?.weeklyMinutes
        ) || 420;


    document.getElementById(
        "weekMinutes"
    ).textContent =
        formatMinutes(
            week
        );


    document.getElementById(
        "weekMinutesHint"
    ).textContent =

        week >= weeklyGoal

            ? "недельная цель выполнена"

            : `осталось ${
                formatMinutes(
                    weeklyGoal - week
                )
            }`;


    document.getElementById(
        "streak"
    ).textContent =

        `${streak} ${
            pluralize(
                streak,
                "день",
                "дня",
                "дней"
            )
        }`;
}


/* ---------------------------------------------------------
   КАЛЕНДАРЬ
   --------------------------------------------------------- */

function activityLevel(
    minutes
) {

    if (!minutes) return 0;

    if (minutes < 30) return 1;

    if (minutes < 60) return 2;

    if (minutes < 120) return 3;

    return 4;
}


function renderCalendar() {

    const grid =
        document.getElementById(
            "calendarGrid"
        );


    const map =
        getActivitiesByDate();


    const year =
        currentMonth.getFullYear();


    const month =
        currentMonth.getMonth();


    document.getElementById(
        "monthTitle"
    ).textContent =

        new Intl.DateTimeFormat(
            "ru-RU",
            {
                month: "long",
                year: "numeric"
            }
        ).format(
            currentMonth
        );


    const firstDay =
        new Date(
            year,
            month,
            1
        );


    let startOffset =
        firstDay.getDay() - 1;


    if (startOffset < 0) {

        startOffset = 6;

    }


    const daysInMonth =
        new Date(
            year,
            month + 1,
            0
        ).getDate();


    const cells = [];


    for (
        let i = 0;
        i < startOffset;
        i++
    ) {

        cells.push(
            `<div class="calendar-cell empty"></div>`
        );

    }


    const todayKey =
        dateKey(
            new Date()
        );


    const selectedKey =
        dateKey(
            selectedDate
        );


    for (
        let day = 1;
        day <= daysInMonth;
        day++
    ) {

        const date =
            new Date(
                year,
                month,
                day
            );


        const key =
            dateKey(
                date
            );


        const items =
            map[key] || [];


        const minutes =
            totalMinutes(
                items
            );


        const level =
            activityLevel(
                minutes
            );


        const classes = [

            "calendar-cell",

            `level-${level}`,

            key === todayKey
                ? "today"
                : "",

            key === selectedKey
                ? "selected"
                : ""

        ]
            .filter(Boolean)
            .join(" ");


        cells.push(`

            <button
                class="${classes}"
                data-date="${key}"
            >

                <span class="calendar-day">
                    ${day}
                </span>

                ${
                    minutes

                        ? `
                            <span class="calendar-minutes">
                                ${formatMinutes(minutes)}
                            </span>
                          `

                        : ""
                }

            </button>

        `);
    }


    grid.innerHTML =
        cells.join("");


    grid
        .querySelectorAll(
            "[data-date]"
        )
        .forEach(
            button => {

                button.addEventListener(
                    "click",
                    () => {

                        const date =
                            parseDate(
                                button.dataset.date
                            );


                        if (!date) {
                            return;
                        }


                        selectedDate =
                            date;


                        currentMonth =
                            new Date(
                                date.getFullYear(),
                                date.getMonth(),
                                1
                            );


                        renderCalendar();

                        renderSelectedDay();

                    }
                );

            }
        );
}


/* ---------------------------------------------------------
   ВЫБРАННЫЙ ДЕНЬ
   --------------------------------------------------------- */

function renderSelectedDay() {

    const map =
        getActivitiesByDate();


    const key =
        dateKey(
            selectedDate
        );


    const items =
        map[key] || [];


    const total =
        totalMinutes(
            items
        );


    document.getElementById(
        "selectedDateTitle"
    ).textContent =

        new Intl.DateTimeFormat(
            "ru-RU",
            {
                day: "numeric",
                month: "long",
                year: "numeric"
            }
        ).format(
            selectedDate
        );


    document.getElementById(
        "selectedDayTotal"
    ).textContent =
        formatMinutes(
            total
        );


    const list =
        document.getElementById(
            "dayList"
        );


    if (!items.length) {

        list.innerHTML = `

            <div class="day-empty">

                <span>○</span>

                <div>

                    <strong>
                        Активности пока нет
                    </strong>

                    <p>
                        Выполненные задачи и занятия
                        будут появляться здесь.
                    </p>

                </div>

            </div>

        `;

        return;
    }


    list.innerHTML =

        items.map(
            item => `

                <div class="day-item">

                    <div class="day-dot">
                        ${subjectShort(
                            item.subject
                        )}
                    </div>

                    <div class="day-item-main">

                        <strong>
                            ${escapeHtml(
                                item.task
                            )}
                        </strong>

                        <span>
                            ${escapeHtml(
                                displaySubject(
                                    item.subject
                                )
                            )}
                        </span>

                    </div>

                    <div class="day-item-time">
                        ${formatMinutes(
                            item.minutes
                        )}
                    </div>

                </div>

            `
        ).join("");
}


/* ---------------------------------------------------------
   ПРЕДМЕТ — КОРОТКОЕ НАЗВАНИЕ
   --------------------------------------------------------- */

function subjectShort(
    subject
) {

    const key =
        getSubjectKey(
            subject
        );


    const found =
        SUBJECTS.find(
            item =>
                item.key === key
        );


    return found
        ? found.short
        : "•";
}


function displaySubject(
    subject
) {

    const key =
        getSubjectKey(
            subject
        );


    const found =
        SUBJECTS.find(
            item =>
                item.key === key
        );


    return found
        ? found.name
        : subject || "Другое";
}


/* ---------------------------------------------------------
   БЕЗОПАСНЫЙ ТЕКСТ
   --------------------------------------------------------- */

function escapeHtml(
    value
) {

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
   СОБЫТИЯ
   --------------------------------------------------------- */

function bindEvents() {

    document
        .getElementById(
            "prevMonth"
        )
        .addEventListener(
            "click",
            () => {

                currentMonth =
                    new Date(
                        currentMonth.getFullYear(),
                        currentMonth.getMonth() - 1,
                        1
                    );

                renderCalendar();

            }
        );


    document
        .getElementById(
            "nextMonth"
        )
        .addEventListener(
            "click",
            () => {

                currentMonth =
                    new Date(
                        currentMonth.getFullYear(),
                        currentMonth.getMonth() + 1,
                        1
                    );

                renderCalendar();

            }
        );


    document
        .getElementById(
            "todayBtn"
        )
        .addEventListener(
            "click",
            () => {

                const now =
                    new Date();


                selectedDate =
                    new Date(
                        now.getFullYear(),
                        now.getMonth(),
                        now.getDate()
                    );


                currentMonth =
                    new Date(
                        now.getFullYear(),
                        now.getMonth(),
                        1
                    );


                renderCalendar();

                renderSelectedDay();

            }
        );


    document
        .querySelectorAll(
            ".period-btn"
        )
        .forEach(
            button => {

                button.addEventListener(
                    "click",
                    () => {

                        document
                            .querySelectorAll(
                                ".period-btn"
                            )
                            .forEach(
                                item =>
                                    item.classList.remove(
                                        "active"
                                    )
                            );


                        button.classList.add(
                            "active"
                        );


                        currentEntPeriod =
                            button.dataset.period;


                        drawEntChart();

                    }
                );

            }
        );
}


/* ---------------------------------------------------------
   ОБНОВЛЕНИЕ ВСЕЙ АНАЛИТИКИ
   --------------------------------------------------------- */

function updateAnalytics() {

    updateEntCards();

    updateActivityStats();

    renderSubjectBars();

    renderCalendar();

    renderSelectedDay();

    drawEntChart();
}


/* ---------------------------------------------------------
   ТЕКУЩАЯ ДАТА
   --------------------------------------------------------- */

function setCurrentDate() {

    const element =
        document.getElementById(
            "currentDate"
        );


    if (!element) return;


    element.textContent =

        new Intl.DateTimeFormat(
            "ru-RU",
            {
                day: "numeric",
                month: "long",
                year: "numeric"
            }
        ).format(
            new Date()
        );
}


/* ---------------------------------------------------------
   ИНИЦИАЛИЗАЦИЯ
   --------------------------------------------------------- */

function initAnalytics() {

    setCurrentDate();

    updateAnalytics();

    bindEvents();
}


document.addEventListener(
    "DOMContentLoaded",
    initAnalytics
);


/* ---------------------------------------------------------
   СИНХРОНИЗАЦИЯ
   --------------------------------------------------------- */

/*
   Если данные изменились на этой странице.
*/

window.addEventListener(
    "aituDataUpdated",
    () => {

        updateAnalytics();

    }
);


/*
   Если данные изменились
   в другой открытой вкладке.
*/

window.addEventListener(
    "storage",
    event => {

        if (
            event.key ===
            "aituJourneyData"
        ) {

            updateAnalytics();

        }

    }
);