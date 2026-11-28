/* =========================================
   AITU JOURNEY — GOALS
   ========================================= */

const STORAGE_KEY = "aituJourneyData";

const ENT_TARGET = 105;
const WEEKLY_TARGET = 420;

const SUBJECT_TARGETS = {
    english: 3000,
    history: 2400,
    algebra: 2400,
    informatics: 2400,
    aet: 2400
};


/* =========================
   HELPERS
========================= */

function loadData() {

    try {

        const raw = localStorage.getItem(STORAGE_KEY);

        if (!raw) {
            return {};
        }

        return JSON.parse(raw);

    } catch (error) {

        console.error(
            "Не удалось загрузить AITU Journey:",
            error
        );

        return {};

    }

}


function clamp(value, min = 0, max = 100) {

    return Math.max(
        min,
        Math.min(max, value)
    );

}


function normalizeSubject(subject) {

    if (!subject) {
        return "";
    }

    const value = String(subject)
        .toLowerCase()
        .trim();

    if (
        value.includes("english") ||
        value.includes("англий")
    ) {
        return "english";
    }

    if (
        value.includes("истор") ||
        value.includes("history")
    ) {
        return "history";
    }

    if (
        value.includes("алгеб") ||
        value.includes("математ") ||
        value.includes("math")
    ) {
        return "algebra";
    }

    if (
        value.includes("информ") ||
        value.includes("informatics")
    ) {
        return "informatics";
    }

    if (value.includes("aet")) {
        return "aet";
    }

    return value;

}


function getActivities(data) {

    if (Array.isArray(data.activities)) {
        return data.activities;
    }

    if (Array.isArray(data.activity)) {
        return data.activity;
    }

    if (Array.isArray(data.studySessions)) {
        return data.studySessions;
    }

    return [];

}


function getMinutesBySubject(data) {

    const result = {
        english: 0,
        history: 0,
        algebra: 0,
        informatics: 0,
        aet: 0
    };

    const activities = getActivities(data);

    activities.forEach(activity => {

        const subject = normalizeSubject(
            activity.subject
        );

        if (!(subject in result)) {
            return;
        }

        const minutes = Number(
            activity.minutes ||
            activity.duration ||
            0
        );

        if (minutes > 0) {
            result[subject] += minutes;
        }

    });

    return result;

}


function getEntScores(data) {

    const scores = [];

    if (Array.isArray(data.entScores)) {

        data.entScores.forEach(item => {

            const score = Number(
                item.score ??
                item.result ??
                item.points
            );

            if (
                Number.isFinite(score) &&
                score >= 0
            ) {

                scores.push({
                    score,
                    date: item.date || ""
                });

            }

        });

    }


    if (
        Array.isArray(data.tests) &&
        scores.length === 0
    ) {

        data.tests.forEach(test => {

            const type = String(
                test.type ||
                test.category ||
                ""
            ).toLowerCase();

            if (
                !type.includes("ent") &&
                !type.includes("проб")
            ) {
                return;
            }

            const score = Number(
                test.score ??
                test.result ??
                test.points
            );

            if (
                Number.isFinite(score) &&
                score >= 0
            ) {

                scores.push({
                    score,
                    date: test.date || ""
                });

            }

        });

    }

    scores.sort(
        (a, b) =>
            String(a.date).localeCompare(
                String(b.date)
            )
    );

    return scores;

}


/* =========================
   DATE
========================= */

function renderDate() {

    const element =
        document.getElementById("currentDate");

    if (!element) {
        return;
    }

    const today = new Date();

    element.textContent =
        today.toLocaleDateString(
            "ru-RU",
            {
                day: "numeric",
                month: "long",
                year: "numeric"
            }
        );

}


/* =========================
   DAYS LEFT
========================= */

function renderDaysLeft() {

    const element =
        document.getElementById("daysLeft");

    if (!element) {
        return;
    }

    /*
       Ориентировочная дата окончания
       11 класса.
    */

    const targetDate =
        new Date("2028-05-31T23:59:59");

    const today = new Date();

    const difference =
        targetDate.getTime() -
        today.getTime();

    const days = Math.max(
        0,
        Math.ceil(
            difference /
            (1000 * 60 * 60 * 24)
        )
    );

    element.textContent =
        `${days} дней`;

}


/* =========================
   CURRENT ENT
========================= */

function renderEnt(data) {

    const scores =
        getEntScores(data);

    const current =
        scores.length > 0
            ? scores[scores.length - 1].score
            : 0;


    const percent =
        clamp(
            (current / ENT_TARGET) * 100
        );


    const currentElement =
        document.getElementById(
            "currentEnt"
        );

    const textElement =
        document.getElementById(
            "entGoalText"
        );

    const percentElement =
        document.getElementById(
            "goalEntPercent"
        );

    const barElement =
        document.getElementById(
            "goalEntBar"
        );

    const currentTextElement =
        document.getElementById(
            "goalEntCurrent"
        );


    if (currentElement) {
        currentElement.textContent =
            current;
    }


    if (textElement) {

        const difference =
            Math.max(
                0,
                ENT_TARGET - current
            );

        textElement.textContent =
            difference > 0
                ? `до цели: ${difference} баллов`
                : "цель достигнута";

    }


    if (percentElement) {
        percentElement.textContent =
            `${Math.round(percent)}%`;
    }


    if (barElement) {
        barElement.style.width =
            `${percent}%`;
    }


    if (currentTextElement) {
        currentTextElement.textContent =
            `${current} / ${ENT_TARGET} баллов`;
    }

    return percent;

}


/* =========================
   SUBJECT GOALS
========================= */

function renderSubjectGoal(
    subject,
    data
) {

    const minutes =
        getMinutesBySubject(data);

    const current =
        minutes[subject] || 0;

    const target =
        SUBJECT_TARGETS[subject];

    const percent =
        clamp(
            (current / target) * 100
        );


    const names = {
        aet: "Aet",
        english: "English",
        history: "History",
        algebra: "Algebra",
        informatics: "Informatics"
    };


    const idMap = {

        aet: {
            percent: "goalAetPercent",
            bar: "goalAetBar"
        },

        english: {
            percent: "goalEnglishPercent",
            bar: "goalEnglishBar"
        },

        history: {
            percent: "goalHistoryPercent",
            bar: "goalHistoryBar"
        },

        algebra: {
            percent: "goalAlgebraPercent",
            bar: "goalAlgebraBar"
        },

        informatics: {
            percent: "goalInformaticsPercent",
            bar: "goalInformaticsBar"
        }

    };


    const ids =
        idMap[subject];

    if (!ids) {
        return percent;
    }


    const percentElement =
        document.getElementById(
            ids.percent
        );

    const barElement =
        document.getElementById(
            ids.bar
        );


    if (percentElement) {

        percentElement.textContent =
            `${Math.round(percent)}%`;

    }


    if (barElement) {

        barElement.style.width =
            `${percent}%`;

    }


    return percent;

}


/* =========================
   WEEK MINUTES
========================= */

function getWeekMinutes(data) {

    const activities =
        getActivities(data);

    const today = new Date();

    today.setHours(
        23,
        59,
        59,
        999
    );


    const weekStart =
        new Date(today);

    weekStart.setDate(
        today.getDate() - 6
    );

    weekStart.setHours(
        0,
        0,
        0,
        0
    );


    let total = 0;


    activities.forEach(activity => {

        if (!activity.date) {
            return;
        }

        const date =
            new Date(
                `${activity.date}T12:00:00`
            );

        if (
            Number.isNaN(
                date.getTime()
            )
        ) {
            return;
        }


        if (
            date >= weekStart &&
            date <= today
        ) {

            total += Number(
                activity.minutes ||
                activity.duration ||
                0
            );

        }

    });


    return total;

}


function renderWeekMinutes(data) {

    const element =
        document.getElementById(
            "weekMinutes"
        );

    if (!element) {
        return;
    }

    const minutes =
        getWeekMinutes(data);

    element.textContent =
        `${minutes} мин`;

}


/* =========================
   PRIORITIES
========================= */

function renderPriorities(data) {

    const container =
        document.getElementById(
            "priorityList"
        );

    if (!container) {
        return;
    }


    const minutes =
        getMinutesBySubject(data);


    const subjects = [

        {
            key: "english",
            title: "English",
            description:
                "Укреплять словарный запас, грамматику и навыки для AET."
        },

        {
            key: "history",
            title: "История Казахстана",
            description:
                "Закрывать пробелы по периодам и регулярно решать тесты."
        },

        {
            key: "algebra",
            title: "Алгебра",
            description:
                "Продолжать работу с темами и сложными задачами."
        },

        {
            key: "informatics",
            title: "Информатика",
            description:
                "Сочетать подготовку к ЕНТ с программированием."
        },

        {
            key: "aet",
            title: "AET",
            description:
                "Постепенно развивать английский и логическое мышление."
        }

    ];


    const sorted =
        subjects
            .map(subject => {

                const progress =
                    clamp(
                        (
                            (minutes[subject.key] || 0) /
                            SUBJECT_TARGETS[subject.key]
                        ) * 100
                    );

                return {
                    ...subject,
                    progress
                };

            })
            .sort(
                (a, b) =>
                    a.progress - b.progress
            )
            .slice(0, 3);


    container.innerHTML = "";


    sorted.forEach(
        (subject, index) => {

            const item =
                document.createElement("div");

            item.className =
                "priority-item";


            item.innerHTML = `

                <div class="priority-number">
                    ${index + 1}
                </div>

                <div class="priority-content">

                    <strong>
                        ${subject.title}
                    </strong>

                    <span>
                        ${subject.description}
                    </span>

                </div>

            `;


            container.appendChild(item);

        }
    );

}


/* =========================
   OVERALL PROGRESS
========================= */

function renderOverall(
    entPercent,
    subjectPercents
) {

    /*
       ЕНТ имеет больший вес,
       потому что это главная цель.

       Остальные направления
       помогают подготовиться к поступлению.
    */

    const values = [
        entPercent,
        subjectPercents.aet,
        subjectPercents.english,
        subjectPercents.history,
        subjectPercents.algebra,
        subjectPercents.informatics
    ];


    const validValues =
        values.filter(
            value =>
                Number.isFinite(value)
        );


    const average =
        validValues.length
            ? validValues.reduce(
                (sum, value) =>
                    sum + value,
                0
            ) / validValues.length
            : 0;


    const overall =
        clamp(average);


    const textElement =
        document.getElementById(
            "overallGoalPercent"
        );

    const barElement =
        document.getElementById(
            "overallGoalBar"
        );


    if (textElement) {

        textElement.textContent =
            `${Math.round(overall)}%`;

    }


    if (barElement) {

        barElement.style.width =
            `${overall}%`;

    }

}


/* =========================
   INIT
========================= */

function initGoals() {

    const data =
        loadData();


    renderDate();

    renderDaysLeft();

    const entPercent =
        renderEnt(data);


    renderWeekMinutes(data);


    const subjectPercents = {

        aet:
            renderSubjectGoal(
                "aet",
                data
            ),

        english:
            renderSubjectGoal(
                "english",
                data
            ),

        history:
            renderSubjectGoal(
                "history",
                data
            ),

        algebra:
            renderSubjectGoal(
                "algebra",
                data
            ),

        informatics:
            renderSubjectGoal(
                "informatics",
                data
            )

    };


    renderOverall(
        entPercent,
        subjectPercents
    );


    renderPriorities(data);

}


document.addEventListener(
    "DOMContentLoaded",
    initGoals
);


/*
   Если данные изменились на другой странице,
   можно вызвать это вручную:
   
   window.dispatchEvent(
       new Event("aituDataUpdated")
   );
*/

window.addEventListener(
    "aituDataUpdated",
    initGoals
);