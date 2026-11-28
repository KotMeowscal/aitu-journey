/* =========================================
   AITU JOURNEY — ACHIEVEMENTS
   ========================================= */

const STORAGE_KEY = "aituJourneyData";

let data = {};
let achievements = [];
let currentFilter = "all";


/* ---------- DATA ---------- */

function loadData() {
    try {
        data = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    } catch (error) {
        data = {};
    }
}


function getActivities() {
    const sources = [
        data.activities,
        data.activity,
        data.studySessions
    ];

    for (const source of sources) {
        if (Array.isArray(source) && source.length > 0) {
            return source;
        }
    }

    return [];
}


function normalizeDate(value) {
    if (!value) return null;

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return null;
    }

    return date.toISOString().slice(0, 10);
}


function getToday() {
    const now = new Date();

    return [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, "0"),
        String(now.getDate()).padStart(2, "0")
    ].join("-");
}


function getStudyRecords() {
    const records = [];

    getActivities().forEach(item => {
        const date = normalizeDate(
            item.date || item.createdAt || item.startedAt
        );

        if (!date) return;

        const minutes = Number(
            item.minutes ??
            item.duration ??
            item.time ??
            0
        );

        const completed =
            item.completed !== false;

        if (!completed && minutes <= 0) return;

        records.push({
            date,
            minutes: Math.max(0, minutes)
        });
    });

    /*
     * Если активностей пока нет, используем завершённые задачи
     * как факт активности. Время при этом не выдумываем.
     */
    if (records.length === 0 && Array.isArray(data.tasks)) {
        data.tasks.forEach(task => {
            if (!task.completed) return;

            const date = normalizeDate(
                task.date ||
                task.completedAt ||
                task.createdAt
            );

            if (!date) return;

            records.push({
                date,
                minutes: 0
            });
        });
    }

    return records;
}


/* ---------- STATISTICS ---------- */

function getTotalMinutes(records) {
    return records.reduce(
        (sum, item) => sum + item.minutes,
        0
    );
}


function getUniqueDates(records) {
    return [...new Set(
        records.map(item => item.date)
    )].sort();
}


function getCurrentStreak(records) {
    const dates = new Set(getUniqueDates(records));

    let current = new Date();

    let todayKey = getToday();

    if (!dates.has(todayKey)) {
        current.setDate(current.getDate() - 1);
    }

    let streak = 0;

    while (true) {
        const key = [
            current.getFullYear(),
            String(current.getMonth() + 1).padStart(2, "0"),
            String(current.getDate()).padStart(2, "0")
        ].join("-");

        if (!dates.has(key)) {
            break;
        }

        streak++;

        current.setDate(current.getDate() - 1);
    }

    return streak;
}


function getBestEnt() {
    const scores = [];

    if (Array.isArray(data.entScores)) {
        data.entScores.forEach(item => {
            const score = Number(
                item.score ??
                item.result ??
                item.points
            );

            if (Number.isFinite(score)) {
                scores.push(score);
            }
        });
    }

    if (Array.isArray(data.tests)) {
        data.tests.forEach(test => {
            const type = String(
                test.type ||
                test.name ||
                ""
            ).toLowerCase();

            const score = Number(
                test.score ??
                test.result ??
                test.points
            );

            if (
                Number.isFinite(score) &&
                (
                    type.includes("ент") ||
                    type.includes("ent") ||
                    test.isENT === true
                )
            ) {
                scores.push(score);
            }
        });
    }

    return scores.length ? Math.max(...scores) : null;
}


function getWeeklyMinutes() {
    const records = getStudyRecords();

    const now = new Date();
    now.setHours(23, 59, 59, 999);

    const start = new Date(now);
    start.setDate(start.getDate() - 6);
    start.setHours(0, 0, 0, 0);

    return records
        .filter(item => {
            const date = new Date(item.date + "T12:00:00");
            return date >= start && date <= now;
        })
        .reduce(
            (sum, item) => sum + item.minutes,
            0
        );
}


function getActivityDateCount() {
    return getUniqueDates(getStudyRecords()).length;
}


/* ---------- ACHIEVEMENTS ---------- */

function buildAchievements() {
    const records = getStudyRecords();

    const totalMinutes = getTotalMinutes(records);
    const streak = getCurrentStreak(records);
    const bestEnt = getBestEnt();
    const activeDays = getActivityDateCount();
    const weeklyMinutes = getWeeklyMinutes();

    return [

        {
            id: "first-step",
            icon: "✓",
            title: "Первый шаг",
            description: "Заняться подготовкой хотя бы один раз.",
            current: records.length > 0 ? 1 : 0,
            target: 1,
            type: "count"
        },

        {
            id: "streak-7",
            icon: "🔥",
            title: "7 дней подряд",
            description: "Заниматься подготовкой семь дней подряд.",
            current: streak,
            target: 7,
            type: "days"
        },

        {
            id: "hours-10",
            icon: "◷",
            title: "10 часов подготовки",
            description: "Накопить первые 10 часов подготовки.",
            current: totalMinutes,
            target: 600,
            type: "minutes"
        },

        {
            id: "hours-25",
            icon: "◷",
            title: "25 часов",
            description: "Накопить 25 часов подготовки.",
            current: totalMinutes,
            target: 1500,
            type: "minutes"
        },

        {
            id: "hours-50",
            icon: "◷",
            title: "50 часов",
            description: "Накопить 50 часов подготовки.",
            current: totalMinutes,
            target: 3000,
            type: "minutes"
        },

        {
            id: "hours-100",
            icon: "◷",
            title: "100 часов",
            description: "Накопить 100 часов подготовки.",
            current: totalMinutes,
            target: 6000,
            type: "minutes"
        },

        {
            id: "ent-70",
            icon: "70",
            title: "ЕНТ 70+",
            description: "Получить 70 или больше баллов на пробном ЕНТ.",
            current: bestEnt || 0,
            target: 70,
            type: "ent"
        },

        {
            id: "ent-80",
            icon: "80",
            title: "ЕНТ 80+",
            description: "Поднять лучший результат до 80 баллов.",
            current: bestEnt || 0,
            target: 80,
            type: "ent"
        },

        {
            id: "ent-90",
            icon: "90",
            title: "ЕНТ 90+",
            description: "Достичь результата 90+.",
            current: bestEnt || 0,
            target: 90,
            type: "ent"
        },

        {
            id: "ent-100",
            icon: "100",
            title: "ЕНТ 100+",
            description: "Перейти отметку 100 баллов.",
            current: bestEnt || 0,
            target: 100,
            type: "ent"
        },

        {
            id: "ent-105",
            icon: "105",
            title: "ЕНТ 105+",
            description: "Достичь главной целевой отметки.",
            current: bestEnt || 0,
            target: 105,
            type: "ent"
        },

        {
            id: "active-30",
            icon: "30",
            title: "30 активных дней",
            description: "Позаниматься в течение 30 разных дней.",
            current: activeDays,
            target: 30,
            type: "days"
        },

        {
            id: "weekly-goal",
            icon: "★",
            title: "Недельная цель",
            description: "Набрать 420 минут подготовки за последние 7 дней.",
            current: weeklyMinutes,
            target: 420,
            type: "minutes"
        }

    ];
}


/* ---------- FORMATTING ---------- */

function formatProgress(achievement) {
    const current = achievement.current;
    const target = achievement.target;

    if (achievement.type === "minutes") {
        const currentHours = current / 60;
        const targetHours = target / 60;

        if (currentHours < 1) {
            return `${Math.floor(current)} / ${target} мин`;
        }

        return `${formatHours(currentHours)} / ${targetHours} ч`;
    }

    if (achievement.type === "ent") {
        return `${Math.floor(current)} / ${target}`;
    }

    if (achievement.type === "days") {
        return `${Math.floor(current)} / ${target} дней`;
    }

    return `${current} / ${target}`;
}


function formatHours(hours) {
    if (hours < 1) {
        return "0";
    }

    if (Number.isInteger(hours)) {
        return String(hours);
    }

    return hours.toFixed(1).replace(".", ",");
}


function getProgress(achievement) {
    if (!achievement.target) return 0;

    return Math.min(
        100,
        Math.max(
            0,
            (achievement.current / achievement.target) * 100
        )
    );
}


/* ---------- RENDER ---------- */

function renderStats() {
    const records = getStudyRecords();

    const totalMinutes = getTotalMinutes(records);
    const streak = getCurrentStreak(records);
    const bestEnt = getBestEnt();

    const earned = achievements.filter(
        achievement => getProgress(achievement) >= 100
    ).length;

    document.getElementById("earnedCount").textContent = earned;
    document.getElementById("totalCount").textContent = achievements.length;

    document.getElementById("statEarned").textContent = earned;
    document.getElementById("statStreak").textContent = streak;
    document.getElementById("statEnt").textContent =
        bestEnt !== null ? bestEnt : "—";
    document.getElementById("statHours").textContent =
        formatHours(totalMinutes / 60);
}


function renderAchievements() {
    const grid = document.getElementById("achievementsGrid");

    let visible = achievements;

    if (currentFilter === "earned") {
        visible = achievements.filter(
            achievement => getProgress(achievement) >= 100
        );
    }

    if (currentFilter === "progress") {
        visible = achievements.filter(
            achievement => getProgress(achievement) < 100
        );
    }

    if (visible.length === 0) {
        grid.innerHTML = `
            <div class="achievements-empty">
                Пока здесь ничего нет.
            </div>
        `;
        return;
    }

    grid.innerHTML = visible.map(achievement => {

        const progress = getProgress(achievement);
        const earned = progress >= 100;

        return `
            <article class="achievement-card ${earned ? "earned" : "locked"}">

                <div class="achievement-card-top">

                    <div class="achievement-card-icon">
                        ${escapeHtml(achievement.icon)}
                    </div>

                    <span class="achievement-status">
                        ${earned ? "Получено" : "В процессе"}
                    </span>

                </div>

                <h3>${escapeHtml(achievement.title)}</h3>

                <p>
                    ${escapeHtml(achievement.description)}
                </p>

                <div class="achievement-progress">

                    <div class="achievement-progress-top">
                        <span>Прогресс</span>
                        <strong>${Math.floor(progress)}%</strong>
                    </div>

                    <div class="progress-line">
                        <div
                            class="progress-fill"
                            style="width: ${progress}%">
                        </div>
                    </div>

                </div>

                <div class="achievement-complete">
                    ${earned
                        ? "✓ Достижение разблокировано"
                        : formatProgress(achievement)}
                </div>

            </article>
        `;
    }).join("");
}


function renderNextAchievement() {
    const next = achievements
        .filter(achievement => getProgress(achievement) < 100)
        .sort((a, b) => getProgress(b) - getProgress(a))[0];

    if (!next) {
        document.getElementById("nextAchievementIcon").textContent = "✓";
        document.getElementById("nextAchievementTitle").textContent =
            "Все достижения получены!";
        document.getElementById("nextAchievementDescription").textContent =
            "Ты закрыл всю текущую коллекцию достижений.";
        document.getElementById("nextAchievementProgress").textContent = "100%";
        document.getElementById("nextAchievementFill").style.width = "100%";
        document.getElementById("nextAchievementValue").textContent =
            "Продолжай двигаться дальше.";
        return;
    }

    const progress = getProgress(next);

    document.getElementById("nextAchievementIcon").textContent =
        next.icon;

    document.getElementById("nextAchievementTitle").textContent =
        next.title;

    document.getElementById("nextAchievementDescription").textContent =
        next.description;

    document.getElementById("nextAchievementProgress").textContent =
        `${Math.floor(progress)}%`;

    document.getElementById("nextAchievementFill").style.width =
        `${progress}%`;

    document.getElementById("nextAchievementValue").textContent =
        formatProgress(next);
}


/* ---------- DATE ---------- */

function renderDate() {
    const element = document.getElementById("todayDate");

    if (!element) return;

    const now = new Date();

    element.textContent = now.toLocaleDateString(
        "ru-RU",
        {
            day: "numeric",
            month: "long"
        }
    );
}


/* ---------- FILTERS ---------- */

function initFilters() {
    document
        .querySelectorAll(".achievement-filter-btn")
        .forEach(button => {

            button.addEventListener("click", () => {

                document
                    .querySelectorAll(".achievement-filter-btn")
                    .forEach(item =>
                        item.classList.remove("active")
                    );

                button.classList.add("active");

                currentFilter = button.dataset.filter;

                renderAchievements();
            });

        });
}


/* ---------- SAFETY ---------- */

function escapeHtml(value) {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}


/* ---------- UPDATE ---------- */

function renderPage() {
    loadData();

    achievements = buildAchievements();

    renderDate();
    renderStats();
    renderAchievements();
    renderNextAchievement();
}


window.addEventListener(
    "storage",
    event => {
        if (event.key === STORAGE_KEY) {
            renderPage();
        }
    }
);


window.addEventListener(
    "aituDataUpdated",
    () => {
        renderPage();
    }
);


/* ---------- INIT ---------- */

document.addEventListener("DOMContentLoaded", () => {
    initFilters();
    renderPage();
});