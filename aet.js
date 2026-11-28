"use strict";

/* =========================================================
   AITU JOURNEY — AET
   ========================================================= */

const AET_STORAGE_KEY = "aituJourneyAET";

const AET_SKILLS = [
    "Vocabulary",
    "Grammar",
    "Reading",
    "Listening",
    "AET Practice"
];

const DEFAULT_DATA = {
    sessions: [],
    skills: {
        Vocabulary: 20,
        Grammar: 18,
        Reading: 25,
        Listening: 15,
        "AET Practice": 0
    }
};

let data = loadData();
let sessionModal = null;


/* =========================================================
   HELPERS
   ========================================================= */

function $(id) {
    return document.getElementById(id);
}

function firstElement(...ids) {
    for (const id of ids) {
        const element = $(id);

        if (element) {
            return element;
        }
    }

    return null;
}

function escapeHTML(value) {
    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

function uid() {
    return (
        Date.now().toString(36) +
        Math.random().toString(36).slice(2)
    );
}

function clamp(value, min, max) {
    return Math.min(
        max,
        Math.max(min, value)
    );
}

function todayString() {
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
        return "—";
    }

    const date = new Date(
        `${dateString}T00:00:00`
    );

    if (Number.isNaN(date.getTime())) {
        return dateString;
    }

    return date.toLocaleDateString(
        "ru-RU",
        {
            day: "2-digit",
            month: "2-digit",
            year: "numeric"
        }
    );
}


/* =========================================================
   STORAGE
   ========================================================= */

function loadData() {
    try {
        const saved =
            localStorage.getItem(
                AET_STORAGE_KEY
            );

        if (!saved) {
            return {
                sessions: [],
                skills: {
                    ...DEFAULT_DATA.skills
                }
            };
        }

        const parsed =
            JSON.parse(saved);

        const sessions =
            Array.isArray(parsed.sessions)
                ? parsed.sessions
                : [];

        const skills = {
            ...DEFAULT_DATA.skills,
            ...(parsed.skills || {})
        };

        /*
         * Если в старой версии использовалось
         * "AET", переносим значение в
         * "AET Practice".
         */
        if (
            parsed.skills &&
            parsed.skills.AET !== undefined &&
            (
                parsed.skills["AET Practice"] === undefined ||
                parsed.skills["AET Practice"] === 0
            )
        ) {
            skills["AET Practice"] =
                clamp(
                    Number(parsed.skills.AET) || 0,
                    0,
                    100
                );
        }

        return {
            sessions: sessions.map(
                normalizeSession
            ),
            skills: normalizeSkills(skills)
        };

    } catch (error) {
        console.error(
            "Ошибка загрузки AET:",
            error
        );

        return {
            sessions: [],
            skills: {
                ...DEFAULT_DATA.skills
            }
        };
    }
}

function normalizeSkills(skills) {
    const result = {
        ...DEFAULT_DATA.skills
    };

    for (const skill of AET_SKILLS) {
        const value =
            Number(skills?.[skill]);

        if (Number.isFinite(value)) {
            result[skill] =
                clamp(
                    Math.round(value),
                    0,
                    100
                );
        }
    }

    return result;
}

function normalizeSession(session) {
    let skill =
        session?.skill || "AET Practice";

    /*
     * Старое название "AET"
     * превращаем в "AET Practice".
     */
    if (skill === "AET") {
        skill = "AET Practice";
    }

    if (!AET_SKILLS.includes(skill)) {
        skill = "AET Practice";
    }

    let score = null;

    if (
        session?.score !== null &&
        session?.score !== undefined &&
        session?.score !== ""
    ) {
        const parsedScore =
            Number(session.score);

        if (Number.isFinite(parsedScore)) {
            score = clamp(
                Math.round(parsedScore),
                0,
                100
            );
        }
    }

    return {
        id:
            session?.id ||
            uid(),

        skill,

        title:
            String(
                session?.title ||
                "Занятие по AET"
            ),

        minutes:
            Math.max(
                1,
                Math.round(
                    Number(
                        session?.minutes || 0
                    )
                )
            ),

        date:
            session?.date ||
            todayString(),

        score,

        createdAt:
            Number(
                session?.createdAt
            ) || Date.now()
    };
}

function saveData() {
    try {
        localStorage.setItem(
            AET_STORAGE_KEY,
            JSON.stringify(data)
        );
    } catch (error) {
        console.error(
            "Ошибка сохранения AET:",
            error
        );
    }
}


/* =========================================================
   STATISTICS
   ========================================================= */

function getSessions() {
    return Array.isArray(data.sessions)
        ? data.sessions
        : [];
}

function getTodaySessions() {
    const today =
        todayString();

    return getSessions().filter(
        session =>
            session.date === today
    );
}

function getTotalMinutes() {
    return getSessions().reduce(
        (total, session) =>
            total +
            Number(
                session.minutes || 0
            ),
        0
    );
}

function getScoredSessions() {
    return getSessions().filter(
        session =>
            typeof session.score === "number" &&
            Number.isFinite(session.score)
    );
}

function calculateAverageScore() {
    const sessions =
        getScoredSessions();

    if (!sessions.length) {
        return null;
    }

    const total =
        sessions.reduce(
            (sum, session) =>
                sum +
                Number(session.score),
            0
        );

    return Math.round(
        total / sessions.length
    );
}

function calculateBestScore() {
    const sessions =
        getScoredSessions();

    if (!sessions.length) {
        return null;
    }

    return Math.max(
        ...sessions.map(
            session =>
                Number(session.score)
        )
    );
}


/* =========================================================
   STREAK
   ========================================================= */

function calculateStreak() {
    const sessions =
        getSessions();

    if (!sessions.length) {
        return 0;
    }

    const dates =
        new Set(
            sessions
                .map(
                    session =>
                        session.date
                )
                .filter(Boolean)
        );

    let current =
        new Date();

    current.setHours(
        0,
        0,
        0,
        0
    );

    let streak = 0;

    while (true) {
        const year =
            current.getFullYear();

        const month =
            String(
                current.getMonth() + 1
            ).padStart(2, "0");

        const day =
            String(
                current.getDate()
            ).padStart(2, "0");

        const key =
            `${year}-${month}-${day}`;

        if (!dates.has(key)) {
            break;
        }

        streak++;

        current.setDate(
            current.getDate() - 1
        );
    }

    return streak;
}


/* =========================================================
   OVERALL PROGRESS
   ========================================================= */

function calculateOverallProgress() {
    const values =
        AET_SKILLS.map(
            skill =>
                Number(
                    data.skills[skill] || 0
                )
        );

    if (!values.length) {
        return 0;
    }

    const total =
        values.reduce(
            (sum, value) =>
                sum + value,
            0
        );

    return clamp(
        Math.round(
            total / values.length
        ),
        0,
        100
    );
}

function getLevel(progress) {
    if (progress >= 80) {
        return "Advanced";
    }

    if (progress >= 60) {
        return "Upper-Intermediate";
    }

    if (progress >= 40) {
        return "Intermediate";
    }

    if (progress >= 25) {
        return "Elementary";
    }

    return "Beginner";
}


/* =========================================================
   SKILL PROGRESS
   ========================================================= */

function calculateSkillProgress(skill) {
    return clamp(
        Math.round(
            Number(
                data.skills[skill] || 0
            )
        ),
        0,
        100
    );
}

function increaseSkillProgress(skill) {
    if (
        !AET_SKILLS.includes(skill)
    ) {
        return;
    }

    const current =
        Number(
            data.skills[skill] || 0
        );

    /*
     * Каждое занятие даёт небольшой
     * прирост навыка.
     */
    data.skills[skill] =
        clamp(
            current + 2,
            0,
            100
        );
}


/* =========================================================
   DATE
   ========================================================= */

function renderDate() {
    const element =
        $("currentDate");

    if (!element) {
        return;
    }

    const date =
        new Date();

    element.textContent =
        date.toLocaleDateString(
            "ru-RU",
            {
                day: "numeric",
                month: "long",
                year: "numeric"
            }
        );
}


/* =========================================================
   OVERALL RENDER
   ========================================================= */

function renderOverallProgress() {
    const progress =
        calculateOverallProgress();

    const numberElement =
        $("overallProgress");

    const bar =
        $("overallProgressBar");

    const level =
        $("currentLevel");

    if (numberElement) {
        /*
         * В HTML уже есть / 100
         * в некоторых версиях.
         * Поэтому здесь только число.
         */
        numberElement.textContent =
            progress;
    }

    if (bar) {
        bar.style.width =
            `${progress}%`;
    }

    if (level) {
        level.textContent =
            getLevel(progress);
    }
}


/* =========================================================
   SKILLS RENDER
   ========================================================= */

function renderSkills() {
    const mapping = {
        Vocabulary: [
            "vocabularyProgress",
            "vocabularyBar"
        ],

        Grammar: [
            "grammarProgress",
            "grammarBar"
        ],

        Reading: [
            "readingProgress",
            "readingBar"
        ],

        Listening: [
            "listeningProgress",
            "listeningBar"
        ],

        "AET Practice": [
            "aetPracticeProgress",
            "aetPracticeBar"
        ]
    };

    /*
     * Поддерживаем также старый вариант,
     * где AET назывался просто AET.
     */
    if (
        !$("aetPracticeProgress") &&
        !$("aetPracticeBar")
    ) {
        mapping["AET Practice"] = null;
    }

    Object.entries(mapping)
        .forEach(
            ([skill, ids]) => {
                if (!ids) {
                    return;
                }

                const progress =
                    calculateSkillProgress(
                        skill
                    );

                const text =
                    $(ids[0]);

                const bar =
                    $(ids[1]);

                if (text) {
                    text.textContent =
                        `${progress}%`;
                }

                if (bar) {
                    bar.style.width =
                        `${progress}%`;
                }
            }
        );
}


/* =========================================================
   STATS RENDER
   ========================================================= */

function renderStats() {
    const sessions =
        getSessions();

    const totalMinutes =
        getTotalMinutes();

    const average =
        calculateAverageScore();

    const best =
        calculateBestScore();

    const streak =
        calculateStreak();

    /*
     * Новые ID
     */
    const totalSessionsElement =
        firstElement(
            "totalSessions",
            "sessionsCount"
        );

    /*
     * Количество занятий
     */
    if (totalSessionsElement) {
        totalSessionsElement.textContent =
            sessions.length;
    }

    /*
     * Время
     */
    const totalMinutesElement =
        $("totalMinutes");

    if (totalMinutesElement) {
        totalMinutesElement.textContent =
            totalMinutes;
    }

    /*
     * Средний результат
     */
    const averageElement =
        $("averageScore");

    if (averageElement) {
        averageElement.textContent =
            average === null
                ? "—"
                : average;
    }

    /*
     * Серия
     */
    const streakElement =
        $("streak");

    if (streakElement) {
        streakElement.textContent =
            streak;
    }

    /*
     * Лучший результат
     */
    const bestElement =
        $("bestScore");

    if (bestElement) {
        bestElement.textContent =
            best === null
                ? "—"
                : `${best}%`;
    }
}


/* =========================================================
   WEAK PLACES
   ========================================================= */

function renderWeakPlaces() {
    const container =
        $("weakPlaces");

    if (!container) {
        return;
    }

    const values =
        AET_SKILLS
            .map(
                skill => ({
                    skill,
                    value:
                        calculateSkillProgress(
                            skill
                        )
                })
            )
            .sort(
                (a, b) =>
                    a.value - b.value
            );

    /*
     * Если специального AET Practice
     * блока в старом HTML нет,
     * всё равно не показываем его
     * как отдельную карточку, если
     * значение равно 0.
     */
    const useful =
        values.filter(
            item =>
                item.value > 0
        );

    if (!useful.length) {
        container.innerHTML = `
            <div class="empty-state">
                Пока недостаточно данных.
            </div>
        `;

        return;
    }

    const weak =
        useful.slice(0, 3);

    container.innerHTML =
        weak.map(
            (item, index) => `
                <div class="weak-item">
                    <div class="weak-number">
                        ${index + 1}
                    </div>

                    <div class="weak-info">
                        <strong>
                            ${escapeHTML(
                                item.skill
                            )}
                        </strong>

                        <span>
                            Нужно продолжать практику
                        </span>
                    </div>

                    <span class="weak-percent">
                        ${item.value}%
                    </span>
                </div>
            `
        ).join("");
}


/* =========================================================
   TODAY
   ========================================================= */

function renderToday() {
    const container =
        firstElement(
            "todaySessions",
            "todayList"
        );

    if (!container) {
        return;
    }

    const sessions =
        getTodaySessions()
            .sort(
                (a, b) =>
                    Number(
                        b.createdAt || 0
                    ) -
                    Number(
                        a.createdAt || 0
                    )
            );

    if (!sessions.length) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">A</div>

                <strong>
                    Пока нет занятий
                </strong>

                <span>
                    Добавь первое занятие по AET.
                </span>
            </div>
        `;

        return;
    }

    /*
     * Используем классы из существующего
     * дизайна AET.
     */
    container.innerHTML =
        sessions.map(
            session => `
                <div class="today-item">

                    <div class="today-dot"></div>

                    <div class="today-info">
                        <strong>
                            ${escapeHTML(
                                session.title
                            )}
                        </strong>

                        <span>
                            ${escapeHTML(
                                session.skill
                            )}
                        </span>
                    </div>

                    <div class="today-time">
                        ${session.minutes} мин
                    </div>

                </div>
            `
        ).join("");
}


/* =========================================================
   HISTORY
   ========================================================= */

function renderHistory() {
    const container =
        $("sessionHistory");

    if (!container) {
        return;
    }

    const sessions =
        [...getSessions()]
            .sort(
                (a, b) =>
                    Number(
                        b.createdAt || 0
                    ) -
                    Number(
                        a.createdAt || 0
                    )
            )
            .slice(0, 10);

    if (!sessions.length) {
        container.innerHTML = `
            <div class="empty-state">

                <div class="empty-icon">
                    ✓
                </div>

                <strong>
                    История пока пустая
                </strong>

                <span>
                    После занятий здесь появится статистика.
                </span>

            </div>
        `;

        return;
    }

    container.innerHTML =
        sessions.map(
            session => `
                <div class="history-item">

                    <div class="history-date">
                        ${formatDate(
                            session.date
                        )}
                    </div>

                    <div class="history-main">

                        <strong>
                            ${escapeHTML(
                                session.title
                            )}
                        </strong>

                        <span>
                            ${escapeHTML(
                                session.skill
                            )}
                        </span>

                    </div>

                    <div class="history-minutes">
                        ${session.minutes} мин
                    </div>

                    <div class="history-score">
                        ${
                            session.score !== null
                                ? `${session.score}/100`
                                : "—"
                        }
                    </div>

                </div>
            `
        ).join("");
}


/* =========================================================
   MODAL
   ========================================================= */

function openModal(selectedSkill = null) {
    if (!sessionModal) {
        sessionModal =
            $("sessionModal");
    }

    if (!sessionModal) {
        return;
    }

    /*
     * Главный класс,
     * который использует AET.
     */
    sessionModal.classList.add(
        "active"
    );

    /*
     * Дополнительная защита,
     * если глобальный CSS скрывает modal.
     */
    sessionModal.style.display =
        "flex";

    sessionModal.style.visibility =
        "visible";

    sessionModal.style.opacity =
        "1";

    sessionModal.style.pointerEvents =
        "auto";

    const dateInput =
        $("sessionDate");

    if (dateInput) {
        dateInput.value =
            todayString();
    }

    const minutesInput =
        $("minutes");

    if (minutesInput) {
        /*
         * Если значение уже есть,
         * оставляем его.
         */
        if (!minutesInput.value) {
            minutesInput.value = "30";
        }
    }

    const titleInput =
        $("sessionTitle");

    if (titleInput) {
        titleInput.value = "";
    }

    const scoreInput =
        $("sessionScore");

    if (scoreInput) {
        scoreInput.value = "";
    }

    const skillInput =
        $("skill");

    if (
        skillInput &&
        selectedSkill
    ) {
        const normalizedSkill =
            selectedSkill === "AET"
                ? "AET Practice"
                : selectedSkill;

        /*
         * В HTML старой версии
         * значение AET.
         */
        const hasOption =
            [...skillInput.options]
                .some(
                    option =>
                        option.value ===
                        normalizedSkill
                );

        if (hasOption) {
            skillInput.value =
                normalizedSkill;
        } else if (
            normalizedSkill ===
            "AET Practice"
        ) {
            const oldAET =
                [...skillInput.options]
                    .find(
                        option =>
                            option.value === "AET"
                    );

            if (oldAET) {
                skillInput.value =
                    "AET";
            }
        }
    }

    setTimeout(
        () => {
            if (titleInput) {
                titleInput.focus();
            }
        },
        50
    );
}

function closeModal() {
    if (!sessionModal) {
        sessionModal =
            $("sessionModal");
    }

    if (!sessionModal) {
        return;
    }

    sessionModal.classList.remove(
        "active"
    );

    /*
     * Не ставим display:none вручную.
     * Это оставляет управление CSS.
     */
}


/* =========================================================
   ADD SESSION
   ========================================================= */

function addSession(event) {
    event.preventDefault();

    const skillInput =
        $("skill");

    const titleInput =
        $("sessionTitle");

    const minutesInput =
        $("minutes");

    const dateInput =
        $("sessionDate");

    const scoreInput =
        $("sessionScore");

    if (
        !skillInput ||
        !titleInput ||
        !minutesInput ||
        !dateInput
    ) {
        console.error(
            "AET: элементы формы не найдены."
        );

        return;
    }

    let skill =
        skillInput.value;

    /*
     * Совместимость со старой HTML-версией.
     */
    if (skill === "AET") {
        skill = "AET Practice";
    }

    if (!AET_SKILLS.includes(skill)) {
        alert(
            "Выбери корректный навык."
        );

        return;
    }

    const title =
        titleInput.value.trim();

    const minutes =
        Number(
            minutesInput.value
        );

    const date =
        dateInput.value;

    const scoreRaw =
        scoreInput
            ? scoreInput.value.trim()
            : "";

    if (!title) {
        titleInput.focus();

        return;
    }

    if (
        !Number.isFinite(minutes) ||
        minutes <= 0
    ) {
        alert(
            "Укажи количество минут."
        );

        minutesInput.focus();

        return;
    }

    if (minutes > 600) {
        alert(
            "Максимальное время — 600 минут."
        );

        minutesInput.focus();

        return;
    }

    if (!date) {
        alert(
            "Выбери дату занятия."
        );

        dateInput.focus();

        return;
    }

    let score = null;

    if (scoreRaw !== "") {
        const parsedScore =
            Number(scoreRaw);

        if (
            !Number.isFinite(
                parsedScore
            )
        ) {
            alert(
                "Результат должен быть числом."
            );

            if (scoreInput) {
                scoreInput.focus();
            }

            return;
        }

        score =
            clamp(
                Math.round(parsedScore),
                0,
                100
            );
    }

    const session = {
        id: uid(),

        skill,

        title,

        minutes:
            Math.round(minutes),

        date,

        score,

        createdAt:
            Date.now()
    };

    /*
     * Добавляем занятие.
     */
    data.sessions.push(
        session
    );

    /*
     * Увеличиваем прогресс навыка.
     */
    increaseSkillProgress(
        skill
    );

    /*
     * Сохраняем.
     */
    saveData();

    /*
     * Обновляем интерфейс.
     */
    renderAll();

    /*
     * Закрываем окно.
     */
    closeModal();
}


/* =========================================================
   CLEAR ALL
   ========================================================= */

function clearAll() {
    const sessions =
        getSessions();

    if (!sessions.length) {
        return;
    }

    const confirmed =
        confirm(
            "Удалить всю историю AET и сбросить прогресс навыков?"
        );

    if (!confirmed) {
        return;
    }

    data = {
        sessions: [],

        skills: {
            ...DEFAULT_DATA.skills
        }
    };

    saveData();

    renderAll();
}


/* =========================================================
   RENDER ALL
   ========================================================= */

function renderAll() {
    renderDate();

    renderOverallProgress();

    renderSkills();

    renderStats();

    renderWeakPlaces();

    renderToday();

    renderHistory();
}


/* =========================================================
   INITIALIZATION
   ========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        sessionModal =
            $("sessionModal");

        /*
         * =============================================
         * ДОБАВИТЬ ЗАНЯТИЕ
         * Поддерживаем оба ID:
         * addSessionButton
         * addSessionBtn
         * =============================================
         */

        const addButton =
            firstElement(
                "addSessionButton",
                "addSessionBtn"
            );

        if (addButton) {
            addButton.addEventListener(
                "click",
                event => {
                    event.preventDefault();

                    openModal();
                }
            );
        }


        /*
         * =============================================
         * ЗАКРЫТИЕ
         * =============================================
         */

        const closeButton =
            $("closeModal");

        if (closeButton) {
            closeButton.addEventListener(
                "click",
                event => {
                    event.preventDefault();

                    closeModal();
                }
            );
        }


        /*
         * =============================================
         * ОТМЕНА
         * =============================================
         */

        const cancelButton =
            $("cancelModal");

        if (cancelButton) {
            cancelButton.addEventListener(
                "click",
                event => {
                    event.preventDefault();

                    closeModal();
                }
            );
        }


        /*
         * =============================================
         * КЛИК ПО ЗАТЕМНЕНИЮ
         * =============================================
         */

        if (sessionModal) {
            sessionModal.addEventListener(
                "click",
                event => {

                    if (
                        event.target ===
                        sessionModal
                    ) {
                        closeModal();
                    }

                }
            );
        }


        /*
         * =============================================
         * ESC
         * =============================================
         */

        document.addEventListener(
            "keydown",
            event => {

                if (
                    event.key === "Escape" &&
                    sessionModal &&
                    sessionModal.classList.contains(
                        "active"
                    )
                ) {
                    closeModal();
                }

            }
        );


        /*
         * =============================================
         * ФОРМА
         * =============================================
         */

        const form =
            $("sessionForm");

        if (form) {
            form.addEventListener(
                "submit",
                addSession
            );
        }


        /*
         * =============================================
         * ОЧИСТИТЬ ВСЁ
         * =============================================
         */

        const clearButton =
            $("clearAllButton");

        if (clearButton) {
            clearButton.addEventListener(
                "click",
                event => {
                    event.preventDefault();

                    clearAll();
                }
            );
        }


        /*
         * =============================================
         * ПЕРВИЧНЫЙ РЕНДЕР
         * =============================================
         */

        renderAll();

        console.log(
            "AITU Journey AET: JS успешно загружен."
        );

        console.log(
            "AET sessions:",
            data.sessions.length
        );

    }
);

/* =========================================================
   AET — FINAL FIX
   Исправление кнопки + совместимость с текущим aet.html
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    console.log("AITU Journey AET: FINAL FIX загружен.");

    /* ---------------------------------------------------------
       MODAL
       --------------------------------------------------------- */

    const modal = document.getElementById("sessionModal");

    /* ---------------------------------------------------------
       КНОПКА "ДОБАВИТЬ ЗАНЯТИЕ"
       
       В актуальном aet.html:
       id="addSessionButton"
       --------------------------------------------------------- */

    const addSessionButton =
        document.getElementById("addSessionButton");

    if (addSessionButton) {

        addSessionButton.addEventListener("click", (event) => {

            event.preventDefault();

            if (typeof openModal === "function") {
                openModal();
            } else if (modal) {

                modal.classList.add("active");

                modal.style.display = "flex";
                modal.style.visibility = "visible";
                modal.style.opacity = "1";
                modal.style.pointerEvents = "auto";

                document.body.style.overflow = "hidden";

                const date =
                    document.getElementById("sessionDate");

                const minutes =
                    document.getElementById("minutes");

                const title =
                    document.getElementById("sessionTitle");

                const score =
                    document.getElementById("sessionScore");

                if (date) {
                    date.value = new Date()
                        .toISOString()
                        .slice(0, 10);
                }

                if (minutes) {
                    minutes.value = "30";
                }

                if (title) {
                    title.value = "";
                    setTimeout(() => title.focus(), 50);
                }

                if (score) {
                    score.value = "";
                }
            }

        });

    } else {

        console.error(
            "AITU Journey AET: кнопка #addSessionButton не найдена."
        );

    }


    /* ---------------------------------------------------------
       КРЕСТИК
       --------------------------------------------------------- */

    const closeModalButton =
        document.getElementById("closeModal");

    if (closeModalButton) {

        closeModalButton.addEventListener("click", (event) => {

            event.preventDefault();

            if (typeof closeModal === "function") {
                closeModal();
            } else if (modal) {

                modal.classList.remove("active");

                modal.style.display = "none";
                modal.style.visibility = "hidden";
                modal.style.opacity = "0";
                modal.style.pointerEvents = "none";

                document.body.style.overflow = "";

            }

        });

    }


    /* ---------------------------------------------------------
       ОТМЕНА
       --------------------------------------------------------- */

    const cancelModalButton =
        document.getElementById("cancelModal");

    if (cancelModalButton) {

        cancelModalButton.addEventListener("click", (event) => {

            event.preventDefault();

            if (typeof closeModal === "function") {
                closeModal();
            } else if (modal) {

                modal.classList.remove("active");

                modal.style.display = "none";
                modal.style.visibility = "hidden";
                modal.style.opacity = "0";
                modal.style.pointerEvents = "none";

                document.body.style.overflow = "";

            }

        });

    }


    /* ---------------------------------------------------------
       КНОПКА "ОЧИСТИТЬ ВСЁ"
       --------------------------------------------------------- */

    const clearAllButton =
        document.getElementById("clearAllButton");

    if (clearAllButton) {

        clearAllButton.addEventListener("click", (event) => {

            event.preventDefault();

            if (typeof clearAllSessions === "function") {
                clearAllSessions();
            }

        });

    }


    /* ---------------------------------------------------------
       КЛИК ПО ЗАТЕМНЕНИЮ
       --------------------------------------------------------- */

    if (modal) {

        modal.addEventListener("click", (event) => {

            if (event.target === modal) {

                if (typeof closeModal === "function") {
                    closeModal();
                }

            }

        });

    }


    /* ---------------------------------------------------------
       ESC
       --------------------------------------------------------- */

    document.addEventListener("keydown", (event) => {

        if (
            event.key === "Escape" &&
            modal &&
            modal.classList.contains("active")
        ) {

            if (typeof closeModal === "function") {
                closeModal();
            }

        }

    });

});