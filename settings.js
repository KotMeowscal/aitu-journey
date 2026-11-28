/* =====================================================
   AITU JOURNEY
   SETTINGS
   ===================================================== */

document.addEventListener("DOMContentLoaded", function () {

    const STORAGE_KEY = "aituJourneyData";


    /* -------------------------------------------------
       ELEMENT
    ------------------------------------------------- */

    function $(id) {
        return document.getElementById(id);
    }


    /* -------------------------------------------------
       DEFAULT DATA
    ------------------------------------------------- */

    const defaultData = {
        profile: {
            name: "Никита",
            grade: 9,
            university: "AITU",
            direction: "Cybersecurity"
        },

        goals: {
            entTarget: 105,
            entMinimum: 93,
            weeklyMinutes: 420,
            studyMinutesPerDay: 180
        },

        activities: [],
        tasks: [],
        tests: [],
        errors: [],
        achievements: [],

        subjects: {},

        settings: {}
    };


    /* -------------------------------------------------
       LOAD
    ------------------------------------------------- */

    function loadData() {

        try {

            const saved =
                localStorage.getItem(STORAGE_KEY);

            if (!saved) {

                const fresh =
                    JSON.parse(
                        JSON.stringify(defaultData)
                    );

                localStorage.setItem(
                    STORAGE_KEY,
                    JSON.stringify(fresh)
                );

                return fresh;
            }


            const parsed =
                JSON.parse(saved);


            return mergeData(
                defaultData,
                parsed
            );

        } catch (error) {

            console.error(
                "Ошибка загрузки данных:",
                error
            );

            return JSON.parse(
                JSON.stringify(defaultData)
            );
        }
    }


    /* -------------------------------------------------
       MERGE
    ------------------------------------------------- */

    function mergeData(defaults, saved) {

        const result = {
            ...defaults,
            ...saved
        };


        result.profile = {
            ...defaults.profile,
            ...(saved.profile || {})
        };


        result.goals = {
            ...defaults.goals,
            ...(saved.goals || {})
        };


        result.subjects = {
            ...defaults.subjects,
            ...(saved.subjects || {})
        };


        result.settings = {
            ...defaults.settings,
            ...(saved.settings || {})
        };


        const arrays = [
            "activities",
            "tasks",
            "tests",
            "errors",
            "achievements"
        ];


        arrays.forEach(function (key) {

            if (!Array.isArray(result[key])) {
                result[key] = [];
            }

        });


        return result;
    }


    /* -------------------------------------------------
       SAVE
    ------------------------------------------------- */

    function saveData(data) {

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(data)
            );


            window.dispatchEvent(
                new Event("aituDataUpdated")
            );


            return true;

        } catch (error) {

            console.error(
                "Ошибка сохранения:",
                error
            );

            return false;
        }
    }


    /* -------------------------------------------------
       STATUS
    ------------------------------------------------- */

    let statusTimer;


    function status(text, error) {

        const element =
            $("saveStatus");

        if (!element) {
            return;
        }


        element.textContent = text;

        element.classList.toggle(
            "error",
            !!error
        );


        clearTimeout(statusTimer);


        statusTimer =
            setTimeout(function () {

                element.textContent =
                    "Готово";

                element.classList.remove(
                    "error"
                );

            }, 2500);
    }


    /* -------------------------------------------------
       PLURAL
    ------------------------------------------------- */

    function plural(
        number,
        one,
        few,
        many
    ) {

        const n =
            Math.abs(number) % 100;

        const last =
            n % 10;


        if (n >= 11 && n <= 19) {
            return many;
        }


        if (last === 1) {
            return one;
        }


        if (
            last >= 2 &&
            last <= 4
        ) {
            return few;
        }


        return many;
    }


    /* -------------------------------------------------
       COUNT
    ------------------------------------------------- */

    function count(data, key) {

        if (!Array.isArray(data[key])) {
            return 0;
        }

        return data[key].length;
    }


    /* -------------------------------------------------
       RENDER
    ------------------------------------------------- */

    function render() {

        const data =
            loadData();


        const profile =
            data.profile || {};

        const goals =
            data.goals || {};


        /* PROFILE */

        $("nameInput").value =
            profile.name || "";


        $("gradeInput").value =
            String(
                profile.grade || 9
            );


        $("universityInput").value =
            profile.university || "AITU";


        $("directionInput").value =
            profile.direction ||
            "Cybersecurity";


        /* GOALS */

        $("entTargetInput").value =
            goals.entTarget ?? 105;


        $("entMinimumInput").value =
            goals.entMinimum ?? 93;


        $("weeklyMinutesInput").value =
            goals.weeklyMinutes ?? 420;


        $("dailyMinutesInput").value =
            goals.studyMinutesPerDay ?? 180;


        /* TOP PROFILE */

        const name =
            (profile.name || "Никита")
            .trim();


        $("topName").textContent =
            name || "Никита";


        $("topAvatar").textContent =
            (
                name ||
                "Н"
            )
            .charAt(0)
            .toUpperCase();


        /* COUNTS */

        const activities =
            count(data, "activities");

        const tasks =
            count(data, "tasks");

        const tests =
            count(data, "tests");

        const errors =
            count(data, "errors");

        const achievements =
            count(data, "achievements");


        $("activityCount").textContent =
            activities;

        $("taskCount").textContent =
            tasks;

        $("testCount").textContent =
            tests;

        $("errorCount").textContent =
            errors;

        $("achievementCount").textContent =
            achievements;


        /* MANAGEMENT */

        $("taskManageText").textContent =
            tasks + " " +
            plural(
                tasks,
                "задача",
                "задачи",
                "задач"
            );


        $("activityManageText").textContent =
            activities + " " +
            plural(
                activities,
                "активность",
                "активности",
                "активностей"
            );


        $("testManageText").textContent =
            tests + " " +
            plural(
                tests,
                "пробник",
                "пробника",
                "пробников"
            );


        $("errorManageText").textContent =
            errors + " " +
            plural(
                errors,
                "ошибка",
                "ошибки",
                "ошибок"
            );


        $("achievementManageText").textContent =
            achievements + " " +
            plural(
                achievements,
                "достижение",
                "достижения",
                "достижений"
            );
    }


    /* -------------------------------------------------
       PROFILE SAVE
    ------------------------------------------------- */

    function saveProfile() {

        const data =
            loadData();


        data.profile = {

            name:
                $("nameInput")
                    .value
                    .trim() ||
                "Никита",


            grade:
                Number(
                    $("gradeInput").value
                ) || 9,


            university:
                $("universityInput")
                    .value
                    .trim() ||
                "AITU",


            direction:
                $("directionInput")
                    .value
                    .trim() ||
                "Cybersecurity"

        };


        if (saveData(data)) {

            render();

            status(
                "Профиль сохранён"
            );

        }

    }


    /* -------------------------------------------------
       GOALS SAVE
    ------------------------------------------------- */

    function saveGoals() {

        const data =
            loadData();


        let entTarget =
            Number(
                $("entTargetInput").value
            );


        let entMinimum =
            Number(
                $("entMinimumInput").value
            );


        let weekly =
            Number(
                $("weeklyMinutesInput").value
            );


        let daily =
            Number(
                $("dailyMinutesInput").value
            );


        if (!Number.isFinite(entTarget)) {
            entTarget = 105;
        }


        if (!Number.isFinite(entMinimum)) {
            entMinimum = 93;
        }


        if (!Number.isFinite(weekly)) {
            weekly = 420;
        }


        if (!Number.isFinite(daily)) {
            daily = 180;
        }


        entTarget =
            Math.max(
                0,
                Math.min(
                    140,
                    entTarget
                )
            );


        entMinimum =
            Math.max(
                0,
                Math.min(
                    140,
                    entMinimum
                )
            );


        weekly =
            Math.max(
                0,
                weekly
            );


        daily =
            Math.max(
                0,
                daily
            );


        data.goals = {

            ...(data.goals || {}),

            entTarget:
                entTarget,

            entMinimum:
                entMinimum,

            weeklyMinutes:
                weekly,

            studyMinutesPerDay:
                daily

        };


        if (saveData(data)) {

            render();

            status(
                "Цели сохранены"
            );

        }

    }


    /* -------------------------------------------------
       EXPORT
    ------------------------------------------------- */

    function exportData() {

        const data =
            loadData();


        const json =
            JSON.stringify(
                data,
                null,
                2
            );


        const blob =
            new Blob(
                [json],
                {
                    type:
                        "application/json"
                }
            );


        const url =
            URL.createObjectURL(
                blob
            );


        const link =
            document.createElement(
                "a"
            );


        const date =
            new Date()
                .toISOString()
                .slice(
                    0,
                    10
                );


        link.href =
            url;


        link.download =
            "aitu-journey-backup-" +
            date +
            ".json";


        document.body.appendChild(
            link
        );


        link.click();


        link.remove();


        URL.revokeObjectURL(
            url
        );


        status(
            "Резервная копия создана"
        );
    }


    /* -------------------------------------------------
       IMPORT
    ------------------------------------------------- */

    function importData(file) {

        if (!file) {
            return;
        }


        const reader =
            new FileReader();


        reader.onload =
            function () {

                try {

                    const imported =
                        JSON.parse(
                            reader.result
                        );


                    if (
                        !imported ||
                        typeof imported !==
                            "object"
                    ) {

                        throw new Error(
                            "Неверный файл"
                        );

                    }


                    const data =
                        mergeData(
                            defaultData,
                            imported
                        );


                    saveData(data);


                    render();


                    status(
                        "Данные импортированы"
                    );


                    alert(
                        "Данные успешно импортированы."
                    );

                } catch (error) {

                    console.error(
                        error
                    );


                    status(
                        "Ошибка импорта",
                        true
                    );


                    alert(
                        "Не удалось импортировать файл."
                    );

                }

            };


        reader.readAsText(
            file,
            "UTF-8"
        );
    }


    /* -------------------------------------------------
       CLEAR ONE CATEGORY
    ------------------------------------------------- */

    function clearCollection(key) {

        const data =
            loadData();


        const amount =
            count(
                data,
                key
            );


        if (amount === 0) {

            status(
                "Здесь уже ничего нет"
            );

            return;
        }


        const names = {

            tasks:
                "задачи",

            activities:
                "историю учебы",

            tests:
                "пробники",

            errors:
                "базу ошибок",

            achievements:
                "достижения"

        };


        const confirmed =
            confirm(
                "Удалить " +
                names[key] +
                " (" +
                amount +
                ")?\n\n" +
                "Это действие нельзя отменить."
            );


        if (!confirmed) {
            return;
        }


        data[key] = [];


        saveData(data);


        render();


        status(
            "Данные удалены"
        );
    }


    /* -------------------------------------------------
       FULL RESET
    ------------------------------------------------- */

    function resetAll() {

        const data =
            loadData();


        const total =
            [
                "activities",
                "tasks",
                "tests",
                "errors",
                "achievements"
            ]
            .reduce(
                function (
                    sum,
                    key
                ) {

                    return (
                        sum +
                        count(
                            data,
                            key
                        )
                    );

                },
                0
            );


        if (total === 0) {

            status(
                "Учебные данные уже пусты"
            );

            return;
        }


        const first =
            confirm(
                "Удалить ВСЕ учебные данные?\n\n" +
                "Профиль и цели сохранятся."
            );


        if (!first) {
            return;
        }


        const second =
            confirm(
                "Последнее предупреждение.\n\n" +
                "Будут удалены:\n" +
                "• задачи\n" +
                "• история учебы\n" +
                "• пробники\n" +
                "• ошибки\n" +
                "• достижения\n\n" +
                "Продолжить?"
            );


        if (!second) {
            return;
        }


        data.activities = [];
        data.tasks = [];
        data.tests = [];
        data.errors = [];
        data.achievements = [];


        saveData(data);


        render();


        status(
            "Учебные данные очищены"
        );
    }


    /* -------------------------------------------------
       DATE
    ------------------------------------------------- */

    function updateDate() {

        const date =
            new Date();


        $("currentDate")
            .textContent =
            date.toLocaleDateString(
                "ru-RU",
                {
                    day: "numeric",
                    month: "long",
                    year: "numeric"
                }
            );
    }


    /* -------------------------------------------------
       EVENTS
    ------------------------------------------------- */

    $("saveProfileButton")
        .addEventListener(
            "click",
            saveProfile
        );


    $("saveGoalsButton")
        .addEventListener(
            "click",
            saveGoals
        );


    $("exportButton")
        .addEventListener(
            "click",
            exportData
        );


    $("resetButton")
        .addEventListener(
            "click",
            resetAll
        );


    $("importInput")
        .addEventListener(
            "change",
            function (event) {

                importData(
                    event.target.files[0]
                );

                event.target.value =
                    "";

            }
        );


    document
        .querySelectorAll(
            "[data-clear]"
        )
        .forEach(
            function (button) {

                button.addEventListener(
                    "click",
                    function () {

                        clearCollection(
                            button.dataset.clear
                        );

                    }
                );

            }
        );


    /* -------------------------------------------------
       SYNC
    ------------------------------------------------- */

    window.addEventListener(
        "storage",
        function (event) {

            if (
                event.key ===
                    STORAGE_KEY ||
                event.key === null
            ) {

                render();

            }

        }
    );


    window.addEventListener(
        "aituDataUpdated",
        function () {

            render();

        }
    );


    /* -------------------------------------------------
       START
    ------------------------------------------------- */

    updateDate();

    render();

});