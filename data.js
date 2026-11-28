/* =========================================================
   AITU JOURNEY — ЕДИНАЯ СИСТЕМА ДАННЫХ
   ========================================================= */

const AITU_STORAGE_KEY = "aituJourneyData";

/* ---------------------------------------------------------
   SUPABASE — ОБЛАЧНАЯ СИНХРОНИЗАЦИЯ
--------------------------------------------------------- */

let aituCloudUserId = null;
let aituCloudReady = false;
let aituCloudSaveTimer = null;
let aituCloudSaveQueue = Promise.resolve();


/* ---------------------------------------------------------
   НАЧАЛЬНЫЕ ДАННЫЕ
   --------------------------------------------------------- */

const AITU_DEFAULT_DATA = {

    profile: {
        name: "Никита",
        grade: 9,
        university: "AITU",
        direction: "Cybersecurity"
    },

    goals: {
        entTarget: 105,
        entMinimum: 93,
        aetTarget: null,
        weeklyMinutes: 420,
        studyMinutesPerDay: 180,
        graduationDate: "2028-05-31"
    },

    subjects: {

        english: {
            name: "English",
            priority: "weak",
            target: null
        },

        history: {
            name: "История Казахстана",
            priority: "weak",
            target: null
        },

        algebra: {
            name: "Алгебра",
            priority: "strong",
            target: null
        },

        informatics: {
            name: "Информатика",
            priority: "strong",
            target: null
        },

        aet: {
            name: "AET",
            priority: "normal",
            target: null
        }
    },

    /* Все учебные действия */
    activities: [],

    /* Задачи подготовки */
    tasks: [],

    /* Пробники */
    tests: [],

    /* База ошибок */
    errors: [],

    /* Полученные достижения */
    achievements: [],

    /* История изменений / дополнительные данные */
    history: [],

    settings: {
        theme: "light"
    }
};


/* ---------------------------------------------------------
   СЛУЖЕБНЫЕ ФУНКЦИИ
   --------------------------------------------------------- */

function aituClone(object) {

    return JSON.parse(
        JSON.stringify(object)
    );
}


function aituToday() {

    const date = new Date();

    const year = date.getFullYear();

    const month =
        String(date.getMonth() + 1)
            .padStart(2, "0");

    const day =
        String(date.getDate())
            .padStart(2, "0");

    return `${year}-${month}-${day}`;
}


function aituId() {

    return (
        Date.now() +
        Math.floor(Math.random() * 1000)
    );
}


/* ---------------------------------------------------------
   ЗАГРУЗКА ДАННЫХ
   --------------------------------------------------------- */

function aituLoadData() {

    try {

        const raw =
            localStorage.getItem(
                AITU_STORAGE_KEY
            );

        if (!raw) {

            return aituClone(
                AITU_DEFAULT_DATA
            );
        }

        const saved =
            JSON.parse(raw);

        return aituMergeData(
            aituClone(AITU_DEFAULT_DATA),
            saved
        );

    } catch (error) {

        console.error(
            "AITU Journey: ошибка загрузки данных",
            error
        );

        return aituClone(
            AITU_DEFAULT_DATA
        );
    }
}


/* ---------------------------------------------------------
   ОБЪЕДИНЕНИЕ ДАННЫХ
   --------------------------------------------------------- */

function aituMergeData(
    defaultData,
    savedData
) {

    if (
        !savedData ||
        typeof savedData !== "object"
    ) {

        return defaultData;
    }

    Object.keys(savedData).forEach(
        key => {

            if (

                savedData[key] &&
                typeof savedData[key] === "object" &&
                !Array.isArray(savedData[key]) &&
                defaultData[key] &&
                typeof defaultData[key] === "object" &&
                !Array.isArray(defaultData[key])

            ) {

                defaultData[key] = {

                    ...defaultData[key],
                    ...savedData[key]

                };

            } else {

                defaultData[key] =
                    savedData[key];

            }

        }
    );

    return defaultData;
}


/* ---------------------------------------------------------
   СОХРАНЕНИЕ В SUPABASE
--------------------------------------------------------- */

function aituScheduleCloudSave(data) {

    if (
        !aituCloudReady ||
        !aituCloudUserId ||
        !window.supabaseClient
    ) {
        return;
    }

    const snapshot = aituClone(data);

    clearTimeout(aituCloudSaveTimer);

    aituCloudSaveTimer = setTimeout(() => {

        aituCloudSaveQueue = aituCloudSaveQueue

            .then(async () => {

                const { error } = await window.supabaseClient
                    .from("user_data")
                    .upsert({

                        user_id: aituCloudUserId,

                        data: snapshot,

                        updated_at: new Date().toISOString()

                    }, {
                        onConflict: "user_id"
                    });

                if (error) throw error;
            })

            .catch(error => {

                console.error(
                    "AITU Journey: ошибка синхронизации с Supabase",
                    error
                );

                window.dispatchEvent(
                    new CustomEvent("aituCloudError", {
                        detail: error
                    })
                );
            });

    }, 400);
}


/* ---------------------------------------------------------
   СОХРАНЕНИЕ ЛОКАЛЬНО И В ОБЛАКО
--------------------------------------------------------- */

function aituSaveData(data) {

    try {

        localStorage.setItem(
            AITU_STORAGE_KEY,
            JSON.stringify(data)
        );

        // Отправляем изменения в облако,
        // если синхронизация уже подключена.
        aituScheduleCloudSave(data);

        // Сообщаем другим страницам,
        // что данные изменились.
        window.dispatchEvent(
            new CustomEvent("aituDataUpdated", {
                detail: data
            })
        );

        return true;

    } catch (error) {

        console.error(
            "AITU Journey: ошибка сохранения данных",
            error
        );

        return false;
    }
}


/* ---------------------------------------------------------
   ПЕРВОНАЧАЛЬНАЯ ЗАГРУЗКА ИЗ SUPABASE
--------------------------------------------------------- */

async function aituInitializeCloud() {

    try {

        if (!window.supabaseClient) {
            throw new Error("Supabase не подключён");
        }

        const { data: sessionData, error: sessionError } =
            await window.supabaseClient.auth.getSession();

        if (sessionError) throw sessionError;

        const user = sessionData.session?.user;

        if (!user) {

            return {
                ok: false,
                reason: "no-session"
            };
        }

        const { data: cloudRow, error } =
            await window.supabaseClient
                .from("user_data")
                .select("data")
                .eq("user_id", user.id)
                .maybeSingle();

        if (error) throw error;

        if (cloudRow && cloudRow.data) {

            // Если данные уже есть в облаке,
            // загружаем их на устройство.
            const mergedData = aituMergeData(
                aituClone(AITU_DEFAULT_DATA),
                cloudRow.data
            );

            localStorage.setItem(
                AITU_STORAGE_KEY,
                JSON.stringify(mergedData)
            );

            window.dispatchEvent(
                new CustomEvent("aituDataUpdated", {
                    detail: mergedData
                })
            );

        } else {

            // Если облако пустое,
            // переносим туда локальные данные.
            const localData = aituLoadData();

            const { error: saveError } =
                await window.supabaseClient
                    .from("user_data")
                    .upsert({

                        user_id: user.id,

                        data: localData,

                        updated_at: new Date().toISOString()

                    }, {
                        onConflict: "user_id"
                    });

            if (saveError) throw saveError;
        }

        aituCloudUserId = user.id;
        aituCloudReady = true;

        console.log(
            "AITU Journey: облачная синхронизация подключена"
        );

        return {
            ok: true
        };

    } catch (error) {

        console.error(
            "AITU Journey: ошибка загрузки из Supabase",
            error
        );

        window.dispatchEvent(
            new CustomEvent("aituCloudError", {
                detail: error
            })
        );

        return {
            ok: false,
            error
        };
    }
}


/* ---------------------------------------------------------
   ПОЛУЧИТЬ ДАННЫЕ
   --------------------------------------------------------- */

function aituGetData() {

    return aituLoadData();
}


/* ---------------------------------------------------------
   ДОБАВИТЬ УЧЕБНУЮ АКТИВНОСТЬ
   --------------------------------------------------------- */

function aituAddActivity({

    date = aituToday(),

    subject = "Другое",

    task = "Занятие",

    minutes = 0,

    completed = true

}) {

    const data =
        aituLoadData();

    const activity = {

        id: aituId(),

        date:
            String(date).slice(0, 10),

        subject: subject,

        task: task,

        minutes:
            Math.max(
                0,
                Number(minutes) || 0
            ),

        completed:
            completed !== false
    };

    data.activities.push(
        activity
    );

    aituSaveData(data);

    return activity;
}


/* ---------------------------------------------------------
   УДАЛИТЬ АКТИВНОСТЬ
   --------------------------------------------------------- */

function aituDeleteActivity(id) {

    const data =
        aituLoadData();

    data.activities =
        data.activities.filter(
            activity =>
                activity.id !== id
        );

    aituSaveData(data);
}


/* ---------------------------------------------------------
   ДОБАВИТЬ ЗАДАЧУ
   --------------------------------------------------------- */

function aituAddTask({

    date = aituToday(),

    subject = "Другое",

    title = "Новая задача",

    minutes = 30,

    completed = false

}) {

    const data =
        aituLoadData();

    const task = {

        id: aituId(),

        date:
            String(date).slice(0, 10),

        subject: subject,

        title: title,

        minutes:
            Math.max(
                0,
                Number(minutes) || 0
            ),

        completed:
            Boolean(completed)
    };

    data.tasks.push(
        task
    );

    aituSaveData(data);

    return task;
}


/* ---------------------------------------------------------
   ОТМЕТИТЬ ЗАДАЧУ ВЫПОЛНЕННОЙ
   --------------------------------------------------------- */

function aituCompleteTask(id) {

    /*
       Мы загружаем данные один раз,
       меняем задачу и активность внутри
       одного объекта и только потом сохраняем.
    */

    const data =
        aituLoadData();

    const task =
        data.tasks.find(
            item =>
                item.id === id
        );

    if (!task) {

        return null;
    }

    /*
       Если задача ещё не была выполнена,
       создаём учебную активность.
    */

    if (!task.completed) {

        task.completed = true;

        const activity = {

            id: aituId(),

            date:
                task.date,

            subject:
                task.subject,

            task:
                task.title,

            minutes:
                Math.max(
                    0,
                    Number(task.minutes) || 0
                ),

            completed: true
        };

        data.activities.push(
            activity
        );
    }

    // Сохраняем всё одним действием.
    aituSaveData(data);

    return task;
}


/* ---------------------------------------------------------
   ДОБАВИТЬ ПРОБНИК
   --------------------------------------------------------- */

function aituAddTest({

    type = "ENT",

    name = "Пробный тест",

    date = aituToday(),

    score = 0,

    correct = null,

    total = null,

    note = ""

}) {

    const data =
        aituLoadData();

    const test = {

        id: aituId(),

        type: type,

        name: name,

        date:
            String(date).slice(0, 10),

        score:
            Number(score) || 0,

        correct:
            correct === null
                ? null
                : Number(correct),

        total:
            total === null
                ? null
                : Number(total),

        note: note,

        isENT:
            String(type).toUpperCase() === "ENT",

        createdAt:
            new Date().toISOString()
    };

    data.tests.push(
        test
    );

    aituSaveData(data);

    return test;
}


/* ---------------------------------------------------------
   ДОБАВИТЬ ОШИБКУ
   --------------------------------------------------------- */

function aituAddError({

    subject = "Другое",

    topic = "",

    question = "",

    reason = "",

    date = aituToday()

}) {

    const data =
        aituLoadData();

    const error = {

        id: aituId(),

        subject: subject,

        topic: topic,

        question: question,

        reason: reason,

        fixed: false,

        date:
            String(date).slice(0, 10)
    };

    data.errors.push(
        error
    );

    aituSaveData(data);

    return error;
}


/* ---------------------------------------------------------
   ПОЛУЧИТЬ ВСЕ АКТИВНОСТИ
   --------------------------------------------------------- */

function aituGetActivities() {

    const data =
        aituLoadData();

    return Array.isArray(
        data.activities
    )

        ? data.activities

        : [];
}


/* ---------------------------------------------------------
   ПОЛУЧИТЬ АКТИВНОСТИ ЗА ДЕНЬ
   --------------------------------------------------------- */

function aituGetActivitiesByDate(
    date
) {

    return aituGetActivities()
        .filter(
            activity =>
                activity.date === date
        );
}


/* ---------------------------------------------------------
   МИНУТЫ ЗА ДЕНЬ
   --------------------------------------------------------- */

function aituGetMinutesByDate(
    date
) {

    return aituGetActivitiesByDate(
        date
    )
        .reduce(

            (
                sum,
                activity
            ) =>

                sum +
                Number(
                    activity.minutes || 0
                ),

            0
        );
}


/* ---------------------------------------------------------
   МИНУТЫ ЗА ПЕРИОД
   --------------------------------------------------------- */

function aituGetMinutesBetween(
    startDate,
    endDate
) {

    return aituGetActivities()

        .filter(
            activity =>

                activity.date >= startDate &&
                activity.date <= endDate
        )

        .reduce(

            (
                sum,
                activity
            ) =>

                sum +
                Number(
                    activity.minutes || 0
                ),

            0
        );
}


/* ---------------------------------------------------------
   ПОСЛЕДНИЙ ПРОБНИК ENT
   --------------------------------------------------------- */

function aituGetLatestENT() {

    const data =
        aituLoadData();

    const entTests =
        data.tests

            .filter(
                test =>

                    test.isENT === true ||

                    String(test.type)
                        .toUpperCase() === "ENT"
            )

            .sort(
                (a, b) =>

                    String(b.date)
                        .localeCompare(
                            String(a.date)
                        )
            );

    return entTests.length

        ? entTests[0]

        : null;
}


/* ---------------------------------------------------------
   ЛУЧШИЙ РЕЗУЛЬТАТ ENT
   --------------------------------------------------------- */

function aituGetBestENT() {

    const data =
        aituLoadData();

    const entTests =
        data.tests.filter(
            test =>

                test.isENT === true ||

                String(test.type)
                    .toUpperCase() === "ENT"
        );

    if (!entTests.length) {

        return null;
    }

    return entTests.reduce(

        (best, test) =>

            Number(test.score || 0) >
            Number(best.score || 0)

                ? test

                : best
    );
}


/* ---------------------------------------------------------
   ПРОГРЕСС ДО 105
   --------------------------------------------------------- */

function aituGetENTDistance() {

    const best =
        aituGetBestENT();

    if (!best) {

        return null;
    }

    return Math.max(

        0,

        105 -
        Number(best.score || 0)

    );
}


/* ---------------------------------------------------------
   СЕРИЯ ДНЕЙ
   --------------------------------------------------------- */

function aituGetStreak() {

    const activities =
        aituGetActivities();

    const days =
        new Set(

            activities

                .filter(
                    item =>
                        Number(item.minutes) > 0
                )

                .map(
                    item =>
                        item.date
                )
        );

    let date =
        new Date();

    date.setHours(
        0,
        0,
        0,
        0
    );

    const today =
        aituToday();

    /*
       Если сегодня ещё не учился,
       начинаем проверять со вчера.
    */

    if (!days.has(today)) {

        date.setDate(
            date.getDate() - 1
        );
    }

    let streak = 0;

    while (true) {

        const key =

            `${date.getFullYear()}-` +

            `${String(
                date.getMonth() + 1
            ).padStart(2, "0")}-` +

            `${String(
                date.getDate()
            ).padStart(2, "0")}`;

        if (!days.has(key)) {

            break;
        }

        streak++;

        date.setDate(
            date.getDate() - 1
        );
    }

    return streak;
}


/* ---------------------------------------------------------
   ПОЛУЧИТЬ СТАТИСТИКУ ПРЕДМЕТА
   --------------------------------------------------------- */

function aituGetSubjectMinutes(
    subject
) {

    return aituGetActivities()

        .filter(

            activity =>

                String(
                    activity.subject
                ).toLowerCase() ===

                String(
                    subject
                ).toLowerCase()

        )

        .reduce(

            (
                sum,
                activity
            ) =>

                sum +
                Number(
                    activity.minutes || 0
                ),

            0
        );
}


/* ---------------------------------------------------------
   ЭКСПОРТ AITU
   --------------------------------------------------------- */

window.AITU = {

    STORAGE_KEY:
        AITU_STORAGE_KEY,

    load:
        aituLoadData,

    save:
        aituSaveData,

    getData:
        aituGetData,

    addActivity:
        aituAddActivity,

    deleteActivity:
        aituDeleteActivity,

    addTask:
        aituAddTask,

    completeTask:
        aituCompleteTask,

    addTest:
        aituAddTest,

    addError:
        aituAddError,

    getActivities:
        aituGetActivities,

    getActivitiesByDate:
        aituGetActivitiesByDate,

    getMinutesByDate:
        aituGetMinutesByDate,

    getMinutesBetween:
        aituGetMinutesBetween,

    getLatestENT:
        aituGetLatestENT,

    getBestENT:
        aituGetBestENT,

    getENTDistance:
        aituGetENTDistance,

    getStreak:
        aituGetStreak,

    getSubjectMinutes:
        aituGetSubjectMinutes,

    today:
        aituToday
};


/* ---------------------------------------------------------
   СОЗДАЁМ ХРАНИЛИЩЕ ПРИ ПЕРВОМ ЗАПУСКЕ
   --------------------------------------------------------- */

if (
    !localStorage.getItem(
        AITU_STORAGE_KEY
    )
) {

    aituSaveData(
        aituClone(
            AITU_DEFAULT_DATA
        )
    );
}


/* ---------------------------------------------------------
   ЗАПУСК ОБЛАЧНОЙ СИНХРОНИЗАЦИИ
--------------------------------------------------------- */

// Страницы приложения могут дождаться этого Promise,
// прежде чем отображать данные.
window.AITU.ready = aituInitializeCloud();