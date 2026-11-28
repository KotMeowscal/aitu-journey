/* =========================================================
   AITU JOURNEY — NOTES
   ЦИФРОВАЯ ТЕТРАДЬ

   Отдельная система хранения:
   IndexedDB → AITU_Notes_DB

   НЕ ИСПОЛЬЗУЕТ:
   - data.js
   - aituJourneyData
   - tasks
   - tests
   - activities
   - analytics
========================================================= */

(() => {

    "use strict";


    /* =====================================================
       CONFIG
    ===================================================== */

    const DB_NAME = "AITU_Notes_DB";
    const DB_VERSION = 1;
    const STORE_NAME = "notes";


    const SUBJECTS = {

        mathematics: {
            name: "Математика",
            shortName: "МАТЕМАТИКА",
            icon: "📐"
        },

        informatics: {
            name: "Информатика",
            shortName: "ИНФОРМАТИКА",
            icon: "💻"
        },

        english: {
            name: "English",
            shortName: "ENGLISH",
            icon: "🇬🇧"
        },

        history: {
            name: "История Казахстана",
            shortName: "ИСТОРИЯ КАЗАХСТАНА",
            icon: "🇰🇿"
        },

        aet: {
            name: "AET",
            shortName: "AET",
            icon: "🎯"
        }

    };


    /* =====================================================
       STATE
    ===================================================== */

    let db = null;

    let notes = [];

    let selectedSubject = "all";

    let selectedTag = null;

    let favoritesOnly = false;

    let selectedNoteId = null;

    let searchQuery = "";

    let saveTimer = null;

    let isSaving = false;

    let editorSelection = null;


    /* =====================================================
       DOM
    ===================================================== */

    const $ = selector =>
        document.querySelector(selector);


    const notesPage =
        $(".notes-page");


    const searchInput =
        $("#searchInput");


    const clearSearch =
        $("#clearSearch");


    const subjectList =
        $("#subjectList");


    const notesList =
        $("#notesList");


    const notesEmpty =
        $("#notesEmpty");


    const currentSubjectLabel =
        $("#currentSubjectLabel");


    const currentSubjectTitle =
        $("#currentSubjectTitle");


    const tagsList =
        $("#tagsList");


    const favoritesFilter =
        $("#favoritesFilter");


    const noteEditor =
        $("#noteEditor");


    const editorEmpty =
        $("#editorEmpty");


    const editorWorkspace =
        $("#editorWorkspace");


    const noteTitle =
        $("#noteTitle");


    const noteContent =
        $("#noteContent");


    const editorTags =
        $("#editorTags");


    const addTagBtn =
        $("#addTagBtn");


    const editorDate =
        $("#editorDate");


    const wordCount =
        $("#wordCount");


    const saveIndicator =
        $("#saveIndicator");


    const deleteNoteBtn =
        $("#deleteNoteBtn");


    const newNoteBtn =
        $("#newNoteBtn");


    const emptyNewNoteBtn =
        $("#emptyNewNoteBtn");


    const editorNewNoteBtn =
        $("#editorNewNoteBtn");


    const backToListBtn =
        $("#backToListBtn");


    const newNoteModal =
        $("#newNoteModal");


    const modalOverlay =
        $("#modalOverlay");


    const closeModalBtn =
        $("#closeModalBtn");


    const cancelModalBtn =
        $("#cancelModalBtn");


    const createNoteBtn =
        $("#createNoteBtn");


    const newNoteSubject =
        $("#newNoteSubject");


    const newNoteTitle =
        $("#newNoteTitle");


    const newNoteTags =
        $("#newNoteTags");


    const exportBtn =
        $("#exportBtn");


    const importBtn =
        $("#importBtn");


    const importFile =
        $("#importFile");


    const notesToast =
        $("#notesToast");


    /* =====================================================
       INDEXEDDB
    ===================================================== */

    function openDatabase() {

        return new Promise((resolve, reject) => {

            if (!window.indexedDB) {

                reject(
                    new Error(
                        "IndexedDB не поддерживается этим браузером."
                    )
                );

                return;
            }


            const request =
                indexedDB.open(
                    DB_NAME,
                    DB_VERSION
                );


            request.onupgradeneeded =
                event => {

                    const database =
                        event.target.result;


                    if (
                        !database.objectStoreNames
                            .contains(STORE_NAME)
                    ) {

                        const store =
                            database.createObjectStore(
                                STORE_NAME,
                                {
                                    keyPath: "id"
                                }
                            );


                        store.createIndex(
                            "subject",
                            "subject",
                            {
                                unique: false
                            }
                        );


                        store.createIndex(
                            "updatedAt",
                            "updatedAt",
                            {
                                unique: false
                            }
                        );

                    }

                };


            request.onsuccess =
                () => {

                    db =
                        request.result;


                    db.onversionchange =
                        () => {
                            db.close();
                        };


                    resolve(db);

                };


            request.onerror =
                () => {
                    reject(request.error);
                };

        });

    }


    function getAllNotes() {

        return new Promise(
            (resolve, reject) => {

                const transaction =
                    db.transaction(
                        STORE_NAME,
                        "readonly"
                    );


                const store =
                    transaction.objectStore(
                        STORE_NAME
                    );


                const request =
                    store.getAll();


                request.onsuccess =
                    () => {

                        resolve(
                            request.result || []
                        );

                    };


                request.onerror =
                    () => {
                        reject(request.error);
                    };

            }
        );

    }


    function putNote(note) {

        return new Promise(
            (resolve, reject) => {

                const transaction =
                    db.transaction(
                        STORE_NAME,
                        "readwrite"
                    );


                const store =
                    transaction.objectStore(
                        STORE_NAME
                    );


                const request =
                    store.put(note);


                request.onsuccess =
                    () => {
                        resolve();
                    };


                request.onerror =
                    () => {
                        reject(request.error);
                    };

            }
        );

    }


    function deleteNoteFromDB(id) {

        return new Promise(
            (resolve, reject) => {

                const transaction =
                    db.transaction(
                        STORE_NAME,
                        "readwrite"
                    );


                const store =
                    transaction.objectStore(
                        STORE_NAME
                    );


                const request =
                    store.delete(id);


                request.onsuccess =
                    () => {
                        resolve();
                    };


                request.onerror =
                    () => {
                        reject(request.error);
                    };

            }
        );

    }


    function clearDatabase() {

        return new Promise(
            (resolve, reject) => {

                const transaction =
                    db.transaction(
                        STORE_NAME,
                        "readwrite"
                    );


                const store =
                    transaction.objectStore(
                        STORE_NAME
                    );


                const request =
                    store.clear();


                request.onsuccess =
                    () => {
                        resolve();
                    };


                request.onerror =
                    () => {
                        reject(request.error);
                    };

            }
        );

    }


    /* =====================================================
       UTILS
    ===================================================== */

    function generateId() {

        if (
            window.crypto &&
            typeof crypto.randomUUID === "function"
        ) {

            return crypto.randomUUID();

        }


        return (
            Date.now().toString(36) +
            Math.random().toString(36).slice(2)
        );

    }


    function nowISO() {

        return new Date().toISOString();

    }


    function escapeHTML(value) {

        return String(value ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");

    }


    function formatDate(dateString) {

        if (!dateString) {
            return "—";
        }


        const date =
            new Date(dateString);


        if (Number.isNaN(date.getTime())) {
            return "—";
        }


        return date.toLocaleDateString(
            "ru-RU",
            {
                day: "2-digit",
                month: "short",
                year: "numeric"
            }
        );

    }


    function formatDateTime(dateString) {

        if (!dateString) {
            return "—";
        }


        const date =
            new Date(dateString);


        if (Number.isNaN(date.getTime())) {
            return "—";
        }


        return (
            date.toLocaleDateString(
                "ru-RU",
                {
                    day: "2-digit",
                    month: "long",
                    year: "numeric"
                }
            ) +
            " • " +
            date.toLocaleTimeString(
                "ru-RU",
                {
                    hour: "2-digit",
                    minute: "2-digit"
                }
            )
        );

    }


    function normalizeTags(tags) {

        if (!Array.isArray(tags)) {
            return [];
        }


        return [
            ...new Set(
                tags
                    .map(tag =>
                        String(tag)
                            .trim()
                            .replace(/^#/, "")
                            .toLowerCase()
                    )
                    .filter(Boolean)
            )
        ].slice(0, 30);

    }


    function parseTags(value) {

        if (!value) {
            return [];
        }


        return normalizeTags(
            value.split(",")
        );

    }


    function getSubjectName(subject) {

        return SUBJECTS[subject]
            ? SUBJECTS[subject].name
            : "Без предмета";

    }


    function getSubjectIcon(subject) {

        return SUBJECTS[subject]
            ? SUBJECTS[subject].icon
            : "📖";

    }


    function showToast(message) {

        notesToast.textContent =
            message;


        notesToast.classList.add(
            "show"
        );


        clearTimeout(
            showToast.timer
        );


        showToast.timer =
            setTimeout(
                () => {

                    notesToast.classList.remove(
                        "show"
                    );

                },
                2600
            );

    }


    /* =====================================================
       RICH TEXT
    ===================================================== */

    function sanitizeHTML(html) {

        if (!html) {
            return "";
        }


        const parser =
            new DOMParser();


        const documentFragment =
            parser.parseFromString(
                html,
                "text/html"
            );


        const allowedTags = new Set([
            "P",
            "BR",
            "STRONG",
            "B",
            "EM",
            "I",
            "U",
            "H2",
            "H3",
            "UL",
            "OL",
            "LI",
            "BLOCKQUOTE",
            "MARK",
            "HR",
            "PRE",
            "CODE",
            "DIV",
            "SPAN",
            "A"
        ]);


        const walker =
            documentFragment.createTreeWalker(
                documentFragment.body,
                NodeFilter.SHOW_ELEMENT
            );


        const elements = [];


        let current;

        while (
            current =
                walker.nextNode()
        ) {

            elements.push(current);

        }


        elements.forEach(
            element => {

                if (
                    !allowedTags.has(
                        element.tagName
                    )
                ) {

                    element.replaceWith(
                        ...Array.from(
                            element.childNodes
                        )
                    );

                    return;
                }


                [
                    ...element.attributes
                ].forEach(attribute => {

                    const name =
                        attribute.name.toLowerCase();


                    if (
                        name.startsWith("on") ||
                        name === "style" ||
                        name === "id" ||
                        name === "class"
                    ) {

                        element.removeAttribute(
                            attribute.name
                        );

                    }

                });


                if (
                    element.tagName === "A"
                ) {

                    const href =
                        element.getAttribute(
                            "href"
                        );


                    if (
                        !href ||
                        !/^https?:\/\//i.test(href)
                    ) {

                        element.removeAttribute(
                            "href"
                        );

                    } else {

                        element.setAttribute(
                            "target",
                            "_blank"
                        );

                        element.setAttribute(
                            "rel",
                            "noopener noreferrer"
                        );

                    }

                }

            }
        );


        return documentFragment.body.innerHTML;

    }


    function plainTextFromHTML(html) {

        if (!html) {
            return "";
        }


        const temporary =
            document.createElement("div");


        temporary.innerHTML =
            html;


        return (
            temporary.textContent ||
            temporary.innerText ||
            ""
        );

    }


    function htmlToEditorContent(note) {

        /*
         * Новые конспекты используют contentHtml.
         *
         * Старые конспекты используют content
         * как обычный текст.
         *
         * Поэтому старые записи тоже открываются.
         */

        if (note.contentHtml) {

            return sanitizeHTML(
                note.contentHtml
            );

        }


        if (note.content) {

            return escapeHTML(
                note.content
            )
                .replace(/\r\n/g, "\n")
                .replace(/\n/g, "<br>");

        }


        return "";

    }


    function saveSelection() {

        const selection =
            window.getSelection();


        if (
            !selection ||
            selection.rangeCount === 0
        ) {
            return;
        }


        const range =
            selection.getRangeAt(0);


        if (
            !noteContent.contains(
                range.commonAncestorContainer
            )
        ) {
            return;
        }


        editorSelection =
            range.cloneRange();

    }


    function restoreSelection() {

        if (!editorSelection) {
            return;
        }


        const selection =
            window.getSelection();


        selection.removeAllRanges();

        selection.addRange(
            editorSelection
        );

    }


    function focusEditor() {

        noteContent.focus();

    }


    function execCommand(
        command,
        value = null
    ) {

        restoreSelection();

        focusEditor();


        try {

            document.execCommand(
                command,
                false,
                value
            );

        } catch (error) {

            console.error(
                "Editor command error:",
                error
            );

        }


        saveSelection();

        scheduleSave();

        updateEditorMeta();

    }


    function handleToolbarClick(event) {

        const button =
            event.target.closest(
                ".toolbar-button"
            );


        if (!button) {
            return;
        }


        event.preventDefault();


        const command =
            button.dataset.command;


        const value =
            button.dataset.value || null;


        execCommand(
            command,
            value
        );

    }


    function insertLink() {

        saveSelection();


        const url =
            prompt(
                "Вставь ссылку:"
            );


        if (!url) {
            return;
        }


        if (
            !/^https?:\/\//i.test(url)
        ) {

            showToast(
                "Ссылка должна начинаться с http:// или https://"
            );

            return;
        }


        execCommand(
            "createLink",
            url
        );

    }


    /* =====================================================
       FILTERING
    ===================================================== */

    function getVisibleNotes() {

        let result =
            [...notes];


        if (
            selectedSubject !== "all"
        ) {

            result =
                result.filter(
                    note =>
                        note.subject ===
                        selectedSubject
                );

        }


        if (favoritesOnly) {

            result =
                result.filter(
                    note =>
                        note.favorite === true
                );

        }


        if (selectedTag) {

            result =
                result.filter(
                    note =>
                        Array.isArray(
                            note.tags
                        ) &&
                        note.tags.includes(
                            selectedTag
                        )
                );

        }


        const query =
            searchQuery
                .trim()
                .toLowerCase();


        if (query) {

            result =
                result.filter(
                    note => {

                        const title =
                            String(
                                note.title || ""
                            ).toLowerCase();


                        const content =
                            plainTextFromHTML(
                                note.contentHtml ||
                                note.content ||
                                ""
                            ).toLowerCase();


                        const tags =
                            Array.isArray(
                                note.tags
                            )
                                ? note.tags
                                    .join(" ")
                                    .toLowerCase()
                                : "";


                        const subject =
                            getSubjectName(
                                note.subject
                            ).toLowerCase();


                        return (
                            title.includes(query) ||
                            content.includes(query) ||
                            tags.includes(query) ||
                            subject.includes(query)
                        );

                    }
                );

        }


        result.sort(
            (a, b) =>
                new Date(b.updatedAt) -
                new Date(a.updatedAt)
        );


        return result;

    }


    /* =====================================================
       COUNTERS
    ===================================================== */

    function updateCounters() {

        const counts = {

            all: notes.length,

            mathematics: 0,

            informatics: 0,

            english: 0,

            history: 0,

            aet: 0

        };


        let favorites = 0;


        notes.forEach(note => {

            if (
                counts[note.subject] !== undefined
            ) {

                counts[note.subject]++;

            }


            if (note.favorite) {
                favorites++;
            }

        });


        $("#countAll").textContent =
            counts.all;


        $("#countMathematics").textContent =
            counts.mathematics;


        $("#countInformatics").textContent =
            counts.informatics;


        $("#countEnglish").textContent =
            counts.english;


        $("#countHistory").textContent =
            counts.history;


        $("#countAet").textContent =
            counts.aet;


        $("#countFavorites").textContent =
            favorites;

    }


    /* =====================================================
       TAGS
    ===================================================== */

    function getAllTags() {

        const tagSet =
            new Set();


        notes.forEach(note => {

            if (
                !Array.isArray(note.tags)
            ) {
                return;
            }


            note.tags.forEach(tag => {

                if (tag) {
                    tagSet.add(tag);
                }

            });

        });


        return [
            ...tagSet
        ].sort(
            (a, b) =>
                a.localeCompare(
                    b,
                    "ru"
                )
        );

    }


    function renderTags() {

        const tags =
            getAllTags();


        tagsList.innerHTML = "";


        if (!tags.length) {

            const empty =
                document.createElement(
                    "span"
                );


            empty.textContent =
                "Пока нет тегов";


            empty.className =
                "tags-empty";


            tagsList.appendChild(
                empty
            );


            return;

        }


        tags.forEach(tag => {

            const button =
                document.createElement(
                    "button"
                );


            button.type =
                "button";


            button.className =
                "tag-filter" +
                (
                    selectedTag === tag
                        ? " active"
                        : ""
                );


            button.textContent =
                "#" + tag;


            button.addEventListener(
                "click",
                () => {

                    if (
                        selectedTag === tag
                    ) {

                        selectedTag =
                            null;

                    } else {

                        selectedTag =
                            tag;

                    }


                    renderAll();

                }
            );


            tagsList.appendChild(
                button
            );

        });

    }


    /* =====================================================
       HEADER
    ===================================================== */

    function renderHeader() {

        if (
            selectedSubject === "all"
        ) {

            currentSubjectLabel.textContent =
                favoritesOnly
                    ? "ИЗБРАННОЕ"
                    : "ВСЕ КОНСПЕКТЫ";


            currentSubjectTitle.textContent =
                favoritesOnly
                    ? "Избранное"
                    : "Все конспекты";


            return;

        }


        const subject =
            SUBJECTS[selectedSubject];


        currentSubjectLabel.textContent =
            subject.shortName;


        currentSubjectTitle.textContent =
            subject.name;

    }


    /* =====================================================
       NOTES LIST
    ===================================================== */

    function renderNotes() {

        const visibleNotes =
            getVisibleNotes();


        notesList.innerHTML =
            "";


        if (
            !visibleNotes.length
        ) {

            notesList.style.display =
                "none";


            notesEmpty.hidden =
                false;


            if (searchQuery) {

                $("#emptyTitle")
                    .textContent =
                    "Ничего не найдено";


                $("#emptyDescription")
                    .textContent =
                    "Попробуй изменить поисковый запрос.";

            } else if (
                favoritesOnly
            ) {

                $("#emptyTitle")
                    .textContent =
                    "Избранных конспектов пока нет";


                $("#emptyDescription")
                    .textContent =
                    "Добавляй важные конспекты в избранное.";

            } else {

                $("#emptyTitle")
                    .textContent =
                    "Здесь пока нет конспектов";


                $("#emptyDescription")
                    .textContent =
                    "Создай свой первый конспект и начни собирать знания.";

            }


            return;

        }


        notesList.style.display =
            "block";


        notesEmpty.hidden =
            true;


        visibleNotes.forEach(
            note => {

                const card =
                    document.createElement(
                        "article"
                    );


                card.className =
                    "note-card" +
                    (
                        note.id === selectedNoteId
                            ? " active"
                            : ""
                    );


                const firstTag =
                    Array.isArray(
                        note.tags
                    ) &&
                    note.tags.length
                        ? note.tags[0]
                        : null;


                const preview =
                    plainTextFromHTML(
                        note.contentHtml ||
                        note.content ||
                        ""
                    )
                        .replace(/\s+/g, " ")
                        .trim();


                card.innerHTML = `

                    <div class="note-card-top">

                        <div class="note-card-subject">
                            ${escapeHTML(
                                getSubjectIcon(
                                    note.subject
                                )
                            )}

                            ${escapeHTML(
                                getSubjectName(
                                    note.subject
                                )
                            )}
                        </div>

                        <button
                            class="note-card-favorite ${
                                note.favorite
                                    ? "active"
                                    : ""
                            }"
                            type="button"
                            title="Избранное"
                        >
                            ${
                                note.favorite
                                    ? "★"
                                    : "☆"
                            }
                        </button>

                    </div>


                    <div class="note-card-title">
                        ${escapeHTML(
                            note.title ||
                            "Без названия"
                        )}
                    </div>


                    <div class="note-card-preview">
                        ${escapeHTML(
                            preview ||
                            "Пустой конспект"
                        )}
                    </div>


                    <div class="note-card-bottom">

                        ${
                            firstTag
                                ? `
                                    <span class="note-card-tag">
                                        #${escapeHTML(
                                            firstTag
                                        )}
                                    </span>
                                  `
                                : ""
                        }

                        <span class="note-card-date">
                            ${escapeHTML(
                                formatDate(
                                    note.updatedAt
                                )
                            )}
                        </span>

                    </div>

                `;


                card.addEventListener(
                    "click",
                    event => {

                        if (
                            event.target.closest(
                                ".note-card-favorite"
                            )
                        ) {
                            return;
                        }


                        openNote(
                            note.id
                        );

                    }
                );


                const favoriteButton =
                    card.querySelector(
                        ".note-card-favorite"
                    );


                favoriteButton.addEventListener(
                    "click",
                    async event => {

                        event.stopPropagation();

                        await toggleFavorite(
                            note.id
                        );

                    }
                );


                notesList.appendChild(
                    card
                );

            }
        );

    }


    /* =====================================================
       OPEN NOTE
    ===================================================== */

    function openNote(id) {

        const note =
            notes.find(
                item =>
                    item.id === id
            );


        if (!note) {

            showToast(
                "Конспект не найден."
            );

            return;

        }


        selectedNoteId =
            id;


        noteEditor.classList.add(
            "active"
        );


        editorEmpty.hidden =
            true;


        editorWorkspace.hidden =
            false;


        noteTitle.value =
            note.title || "";


        noteContent.innerHTML =
            htmlToEditorContent(
                note
            );


        renderEditorTags();


        updateEditorMeta();


        renderNotes();


        notesPage.classList.add(
            "editor-open"
        );


        /*
         * ВАЖНО:
         * редактор сразу получает фокус.
         */

        setTimeout(
            () => {

                noteContent.focus();


                placeCaretAtEnd(
                    noteContent
                );

            },
            80
        );

    }


    function placeCaretAtEnd(element) {

        try {

            const range =
                document.createRange();


            const selection =
                window.getSelection();


            range.selectNodeContents(
                element
            );


            range.collapse(
                false
            );


            selection.removeAllRanges();


            selection.addRange(
                range
            );

        } catch (error) {

            console.warn(
                "Caret error:",
                error
            );

        }

    }


    function closeEditor() {

        clearTimeout(
            saveTimer
        );


        selectedNoteId =
            null;


        editorEmpty.hidden =
            false;


        editorWorkspace.hidden =
            true;


        notesPage.classList.remove(
            "editor-open"
        );


        renderNotes();

    }


    function getSelectedNote() {

        return notes.find(
            note =>
                note.id ===
                selectedNoteId
        );

    }


    /* =====================================================
       EDITOR TAGS
    ===================================================== */

    function renderEditorTags() {

        const note =
            getSelectedNote();


        editorTags.innerHTML =
            "";


        if (!note) {
            return;
        }


        (
            note.tags || []
        ).forEach(
            tag => {

                const tagElement =
                    document.createElement(
                        "span"
                    );


                tagElement.className =
                    "editor-tag";


                const text =
                    document.createElement(
                        "span"
                    );


                text.textContent =
                    "#" + tag;


                const remove =
                    document.createElement(
                        "button"
                    );


                remove.type =
                    "button";


                remove.className =
                    "editor-tag-remove";


                remove.textContent =
                    "×";


                remove.title =
                    "Удалить тег";


                remove.addEventListener(
                    "click",
                    async () => {

                        note.tags =
                            note.tags.filter(
                                item =>
                                    item !== tag
                            );


                        await saveNoteImmediately(
                            note
                        );


                        renderEditorTags();

                        renderTags();

                        renderNotes();

                    }
                );


                tagElement.appendChild(
                    text
                );


                tagElement.appendChild(
                    remove
                );


                editorTags.appendChild(
                    tagElement
                );

            }
        );

    }


    function updateEditorMeta() {

        const note =
            getSelectedNote();


        if (!note) {
            return;
        }


        editorDate.textContent =
            "Изменён: " +
            formatDateTime(
                note.updatedAt
            );


        const text =
            plainTextFromHTML(
                noteContent.innerHTML
            ).trim();


        const words =
            text
                ? text.split(/\s+/).length
                : 0;


        wordCount.textContent =
            `${words} ${
                words === 1
                    ? "слово"
                    : words < 5
                        ? "слова"
                        : "слов"
            }`;

    }


    /* =====================================================
       AUTOSAVE
    ===================================================== */

    function markSaving() {

        saveIndicator.textContent =
            "Сохранение...";


        saveIndicator.classList.add(
            "saving"
        );


        saveIndicator.classList.remove(
            "error"
        );

    }


    function markSaved() {

        saveIndicator.textContent =
            "✓ Сохранено";


        saveIndicator.classList.remove(
            "saving"
        );


        saveIndicator.classList.remove(
            "error"
        );

    }


    function markSaveError() {

        saveIndicator.textContent =
            "Ошибка сохранения";


        saveIndicator.classList.remove(
            "saving"
        );


        saveIndicator.classList.add(
            "error"
        );

    }


    function scheduleSave() {

        const note =
            getSelectedNote();


        if (!note) {
            return;
        }


        note.title =
            noteTitle.value.trim() ||
            "Без названия";


        /*
         * Сохраняем одновременно:
         *
         * contentHtml — новый rich editor
         * content     — plain text для совместимости
         */

        note.contentHtml =
            sanitizeHTML(
                noteContent.innerHTML
            );


        note.content =
            plainTextFromHTML(
                note.contentHtml
            );


        note.updatedAt =
            nowISO();


        markSaving();


        clearTimeout(
            saveTimer
        );


        saveTimer =
            setTimeout(
                async () => {

                    try {

                        isSaving =
                            true;


                        await putNote(
                            note
                        );


                        markSaved();


                        renderNotes();


                        updateEditorMeta();

                    } catch (error) {

                        console.error(
                            "Ошибка сохранения:",
                            error
                        );


                        markSaveError();

                    } finally {

                        isSaving =
                            false;

                    }

                },
                500
            );

    }


    async function saveNoteImmediately(note) {

        if (!note) {
            return;
        }


        note.contentHtml =
            sanitizeHTML(
                noteContent.innerHTML
            );


        note.content =
            plainTextFromHTML(
                note.contentHtml
            );


        note.updatedAt =
            nowISO();


        markSaving();


        try {

            await putNote(
                note
            );


            markSaved();

        } catch (error) {

            console.error(
                error
            );


            markSaveError();

        }

    }


    /* =====================================================
       FAVORITES
    ===================================================== */

    async function toggleFavorite(id) {

        const note =
            notes.find(
                item =>
                    item.id === id
            );


        if (!note) {
            return;
        }


        note.favorite =
            !note.favorite;


        note.updatedAt =
            nowISO();


        try {

            await putNote(
                note
            );


            renderAll();

        } catch (error) {

            console.error(error);


            showToast(
                "Не удалось сохранить изменение."
            );

        }

    }


    /* =====================================================
       CREATE NOTE
    ===================================================== */

    function openNewNoteModal() {

        newNoteModal.hidden =
            false;


        newNoteTitle.value =
            "";


        newNoteTags.value =
            "";


        if (
            selectedSubject !== "all" &&
            SUBJECTS[selectedSubject]
        ) {

            newNoteSubject.value =
                selectedSubject;

        } else {

            newNoteSubject.value =
                "mathematics";

        }


        setTimeout(
            () =>
                newNoteTitle.focus(),
            50
        );

    }


    function closeNewNoteModal() {

        newNoteModal.hidden =
            true;

    }


    async function createNote() {

        const subject =
            newNoteSubject.value;


        const title =
            newNoteTitle.value.trim() ||
            "Новый конспект";


        const tags =
            parseTags(
                newNoteTags.value
            );


        const now =
            nowISO();


        const note = {

            id:
                generateId(),

            subject:

                subject,

            title:

                title,

            content:

                "",

            contentHtml:

                "",

            tags:

                tags,

            favorite:

                false,

            createdAt:

                now,

            updatedAt:

                now

        };


        try {

            await putNote(
                note
            );


            notes.push(
                note
            );


            selectedSubject =
                subject;


            selectedTag =
                null;


            favoritesOnly =
                false;


            updateSubjectSelection();


            closeNewNoteModal();


            renderAll();


            openNote(
                note.id
            );


            showToast(
                "Конспект создан. Можно писать."
            );

        } catch (error) {

            console.error(
                error
            );


            showToast(
                "Не удалось создать конспект."
            );

        }

    }


    /* =====================================================
       DELETE
    ===================================================== */

    async function deleteCurrentNote() {

        const note =
            getSelectedNote();


        if (!note) {
            return;
        }


        const confirmed =
            confirm(
                `Удалить конспект «${
                    note.title ||
                    "Без названия"
                }»?\n\n` +
                `Это действие нельзя отменить.`
            );


        if (!confirmed) {
            return;
        }


        try {

            /*
             * Сначала удаляем из IndexedDB.
             */

            await deleteNoteFromDB(
                note.id
            );


            /*
             * Потом удаляем из памяти.
             */

            notes =
                notes.filter(
                    item =>
                        item.id !==
                        note.id
                );


            /*
             * Закрываем редактор.
             */

            selectedNoteId =
                null;


            closeEditor();


            renderAll();


            showToast(
                "Конспект удалён."
            );

        } catch (error) {

            console.error(
                "Delete error:",
                error
            );


            showToast(
                "Не удалось удалить конспект."
            );

        }

    }


    /* =====================================================
       ADD TAG
    ===================================================== */

    async function addTagToCurrentNote() {

        const note =
            getSelectedNote();


        if (!note) {
            return;
        }


        const value =
            prompt(
                "Введи тег без #:"
            );


        if (value === null) {
            return;
        }


        const tags =
            parseTags(
                value
            );


        if (!tags.length) {
            return;
        }


        note.tags =
            normalizeTags([
                ...(note.tags || []),
                ...tags
            ]);


        await saveNoteImmediately(
            note
        );


        renderEditorTags();

        renderTags();

        renderNotes();

    }


    /* =====================================================
       SUBJECTS
    ===================================================== */

    function updateSubjectSelection() {

        document
            .querySelectorAll(
                ".subject-item"
            )
            .forEach(
                button => {

                    button.classList.toggle(
                        "active",
                        button.dataset.subject ===
                        selectedSubject
                    );

                }
            );


        favoritesFilter.classList.toggle(
            "active",
            favoritesOnly
        );

    }


    /* =====================================================
       RENDER ALL
    ===================================================== */

    function renderAll() {

        updateCounters();

        renderHeader();

        renderTags();

        renderNotes();

        updateSubjectSelection();


        if (selectedNoteId) {

            const exists =
                notes.some(
                    note =>
                        note.id ===
                        selectedNoteId
                );


            if (!exists) {

                closeEditor();

            }

        }

    }


    /* =====================================================
       EXPORT
    ===================================================== */

    function createBackupObject() {

        return {

            app:
                "AITU Journey — Notes",

            format:
                "aitu-notes-backup",

            version:
                2,

            exportedAt:
                nowISO(),

            notes:
                notes.map(
                    note => ({

                        id:
                            note.id,

                        subject:
                            note.subject,

                        title:
                            note.title,

                        content:
                            note.content || "",

                        contentHtml:
                            note.contentHtml || "",

                        tags:
                            Array.isArray(
                                note.tags
                            )
                                ? note.tags
                                : [],

                        favorite:
                            Boolean(
                                note.favorite
                            ),

                        createdAt:
                            note.createdAt,

                        updatedAt:
                            note.updatedAt

                    })
                )

        };

    }


    function downloadJSON(
        data,
        filename
    ) {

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


        link.href =
            url;


        link.download =
            filename;


        document.body.appendChild(
            link
        );


        link.click();


        link.remove();


        setTimeout(
            () => {
                URL.revokeObjectURL(
                    url
                );
            },
            1000
        );

    }


    function exportNotes() {

        if (!notes.length) {

            showToast(
                "Пока нечего экспортировать."
            );


            return;

        }


        const backup =
            createBackupObject();


        const date =
            new Date()
                .toISOString()
                .slice(0, 10);


        downloadJSON(
            backup,
            `aitu-notes-backup-${date}.json`
        );


        showToast(
            "Резервная копия создана."
        );

    }


    /* =====================================================
       IMPORT
    ===================================================== */

    function importNotes() {

        importFile.value =
            "";


        importFile.click();

    }


    async function processImport(file) {

        let backup;


        try {

            const text =
                await file.text();


            backup =
                JSON.parse(
                    text
                );

        } catch (error) {

            showToast(
                "Файл не является корректным JSON."
            );


            return;

        }


        if (
            !backup ||
            backup.format !==
                "aitu-notes-backup" ||
            !Array.isArray(
                backup.notes
            )
        ) {

            showToast(
                "Это не резервная копия AITU Notes."
            );


            return;

        }


        const validNotes =
            backup.notes.filter(
                note =>
                    note &&
                    typeof note ===
                        "object" &&
                    SUBJECTS[
                        note.subject
                    ]
            );


        if (!validNotes.length) {

            showToast(
                "В резервной копии нет подходящих конспектов."
            );


            return;

        }


        const choice =
            prompt(
                `В резервной копии найдено ${validNotes.length} конспектов.\n\n` +
                `Напиши:\n` +
                `1 — добавить к существующим\n` +
                `2 — обновить совпадающие\n` +
                `3 — заменить все существующие\n\n` +
                `Отмена — оставить всё как есть.`
            );


        if (
            choice !== "1" &&
            choice !== "2" &&
            choice !== "3"
        ) {

            return;

        }


        try {

            if (
                choice === "3"
            ) {

                const confirmed =
                    confirm(
                        "Все текущие конспекты будут удалены и заменены резервной копией.\n\nПродолжить?"
                    );


                if (!confirmed) {
                    return;
                }


                await clearDatabase();

                notes = [];

            }


            for (
                const imported of validNotes
            ) {

                const cleanHTML =
                    imported.contentHtml
                        ? sanitizeHTML(
                            String(
                                imported.contentHtml
                            )
                        )
                        : "";


                const plainContent =
                    cleanHTML
                        ? plainTextFromHTML(
                            cleanHTML
                        )
                        : String(
                            imported.content ||
                            ""
                        );


                const normalized = {

                    id:
                        imported.id ||
                        generateId(),

                    subject:
                        imported.subject,

                    title:
                        String(
                            imported.title ||
                            "Без названия"
                        ),

                    content:
                        plainContent,

                    contentHtml:
                        cleanHTML ||
                        (
                            plainContent
                                ? escapeHTML(
                                    plainContent
                                ).replace(
                                    /\r\n/g,
                                    "\n"
                                ).replace(
                                    /\n/g,
                                    "<br>"
                                )
                                : ""
                        ),

                    tags:
                        normalizeTags(
                            imported.tags
                        ),

                    favorite:
                        Boolean(
                            imported.favorite
                        ),

                    createdAt:
                        imported.createdAt ||
                        nowISO(),

                    updatedAt:
                        imported.updatedAt ||
                        nowISO()

                };


                const existing =
                    notes.find(
                        note =>
                            note.id ===
                            normalized.id
                    );


                if (
                    choice === "1" &&
                    existing
                ) {

                    normalized.id =
                        generateId();


                    await putNote(
                        normalized
                    );


                    notes.push(
                        normalized
                    );


                    continue;

                }


                await putNote(
                    normalized
                );


                if (existing) {

                    const index =
                        notes.indexOf(
                            existing
                        );


                    notes[index] =
                        normalized;

                } else {

                    notes.push(
                        normalized
                    );

                }

            }


            renderAll();


            showToast(
                `Импортировано: ${validNotes.length}`
            );

        } catch (error) {

            console.error(
                "Import error:",
                error
            );


            showToast(
                "Произошла ошибка при импорте."
            );

        }

    }


    /* =====================================================
       EVENTS
    ===================================================== */

    function setupEvents() {

        /* =================================================
           SEARCH
        ================================================= */

        searchInput.addEventListener(
            "input",
            () => {

                searchQuery =
                    searchInput.value;


                clearSearch.classList.toggle(
                    "visible",
                    Boolean(
                        searchQuery
                    )
                );


                renderNotes();

            }
        );


        clearSearch.addEventListener(
            "click",
            () => {

                searchInput.value =
                    "";


                searchQuery =
                    "";


                clearSearch.classList.remove(
                    "visible"
                );


                searchInput.focus();


                renderNotes();

            }
        );


        /* =================================================
           SUBJECTS
        ================================================= */

        subjectList
            .querySelectorAll(
                ".subject-item"
            )
            .forEach(
                button => {

                    button.addEventListener(
                        "click",
                        () => {

                            selectedSubject =
                                button.dataset.subject;


                            selectedTag =
                                null;


                            favoritesOnly =
                                false;


                            renderAll();

                        }
                    );

                }
            );


        /* =================================================
           FAVORITES
        ================================================= */

        favoritesFilter.addEventListener(
            "click",
            () => {

                favoritesOnly =
                    !favoritesOnly;


                selectedTag =
                    null;


                renderAll();

            }
        );


        /* =================================================
           NEW NOTE
        ================================================= */

        newNoteBtn.addEventListener(
            "click",
            openNewNoteModal
        );


        emptyNewNoteBtn.addEventListener(
            "click",
            openNewNoteModal
        );


        editorNewNoteBtn.addEventListener(
            "click",
            openNewNoteModal
        );


        /* =================================================
           MODAL
        ================================================= */

        closeModalBtn.addEventListener(
            "click",
            closeNewNoteModal
        );


        cancelModalBtn.addEventListener(
            "click",
            closeNewNoteModal
        );


        modalOverlay.addEventListener(
            "click",
            closeNewNoteModal
        );


        createNoteBtn.addEventListener(
            "click",
            createNote
        );


        newNoteTitle.addEventListener(
            "keydown",
            event => {

                if (
                    event.key ===
                    "Enter"
                ) {

                    event.preventDefault();

                    createNote();

                }

            }
        );


        /* =================================================
           TITLE
        ================================================= */

        noteTitle.addEventListener(
            "input",
            scheduleSave
        );


        /* =================================================
           RICH EDITOR
        ================================================= */

        noteContent.addEventListener(
            "input",
            () => {

                saveSelection();

                updateEditorMeta();

                scheduleSave();

            }
        );


        noteContent.addEventListener(
            "keyup",
            saveSelection
        );


        noteContent.addEventListener(
            "mouseup",
            saveSelection
        );


        noteContent.addEventListener(
            "focus",
            saveSelection
        );


        /*
         * Ctrl + S
         */

        noteContent.addEventListener(
            "keydown",
            event => {

                if (
                    (event.ctrlKey ||
                        event.metaKey) &&
                    event.key.toLowerCase() === "s"
                ) {

                    event.preventDefault();

                    saveCurrentNoteNow();

                }


                /*
                 * Ctrl + K → ссылка
                 */

                if (
                    (event.ctrlKey ||
                        event.metaKey) &&
                    event.key.toLowerCase() === "k"
                ) {

                    event.preventDefault();

                    insertLink();

                }

            }
        );


        /* =================================================
           TOOLBAR
        ================================================= */

        document
            .querySelector(
                "#richEditorToolbar"
            )
            .addEventListener(
                "mousedown",
                event => {

                    const button =
                        event.target.closest(
                            ".toolbar-button"
                        );


                    if (!button) {
                        return;
                    }


                    event.preventDefault();

                }
            );


        document
            .querySelector(
                "#richEditorToolbar"
            )
            .addEventListener(
                "click",
                handleToolbarClick
            );


        /* =================================================
           TAGS
        ================================================= */

        addTagBtn.addEventListener(
            "click",
            addTagToCurrentNote
        );


        /* =================================================
           DELETE
        ================================================= */

        deleteNoteBtn.addEventListener(
            "click",
            deleteCurrentNote
        );


        /* =================================================
           BACK
        ================================================= */

        backToListBtn.addEventListener(
            "click",
            closeEditor
        );


        /* =================================================
           EXPORT / IMPORT
        ================================================= */

        exportBtn.addEventListener(
            "click",
            exportNotes
        );


        importBtn.addEventListener(
            "click",
            importNotes
        );


        importFile.addEventListener(
            "change",
            () => {

                const file =
                    importFile.files &&
                    importFile.files[0];


                if (file) {

                    processImport(
                        file
                    );

                }

            }
        );


        /* =================================================
           ESC
        ================================================= */

        document.addEventListener(
            "keydown",
            event => {

                if (
                    event.key === "Escape" &&
                    !newNoteModal.hidden
                ) {

                    closeNewNoteModal();

                }

            }
        );


        /* =================================================
           BEFORE UNLOAD
        ================================================= */

        window.addEventListener(
            "beforeunload",
            () => {

                if (
                    selectedNoteId
                ) {

                    saveCurrentNoteData();

                }

            }
        );

    }


    /* =====================================================
       IMMEDIATE SAVE
    ===================================================== */

    function saveCurrentNoteData() {

        const note =
            getSelectedNote();


        if (!note) {
            return;
        }


        note.title =
            noteTitle.value.trim() ||
            "Без названия";


        note.contentHtml =
            sanitizeHTML(
                noteContent.innerHTML
            );


        note.content =
            plainTextFromHTML(
                note.contentHtml
            );


        note.updatedAt =
            nowISO();

    }


    async function saveCurrentNoteNow() {

        const note =
            getSelectedNote();


        if (!note) {
            return;
        }


        clearTimeout(
            saveTimer
        );


        saveCurrentNoteData();


        markSaving();


        try {

            isSaving =
                true;


            await putNote(
                note
            );


            markSaved();


            renderNotes();


            updateEditorMeta();


            showToast(
                "Конспект сохранён."
            );

        } catch (error) {

            console.error(
                error
            );


            markSaveError();


            showToast(
                "Ошибка сохранения."
            );

        } finally {

            isSaving =
                false;

        }

    }


    /* =====================================================
       START
    ===================================================== */

    async function init() {

        try {

            await openDatabase();


            notes =
                await getAllNotes();


            /*
             * Нормализуем старые записи.
             */

            notes =
                notes.map(
                    note => {

                        if (
                            !note.contentHtml &&
                            note.content
                        ) {

                            note.contentHtml =
                                escapeHTML(
                                    note.content
                                ).replace(
                                    /\r\n/g,
                                    "\n"
                                ).replace(
                                    /\n/g,
                                    "<br>"
                                );

                        }


                        if (
                            !Array.isArray(
                                note.tags
                            )
                        ) {

                            note.tags =
                                [];

                        }


                        if (
                            typeof note.favorite !==
                            "boolean"
                        ) {

                            note.favorite =
                                false;

                        }


                        return note;

                    }
                );


            setupEvents();


            renderAll();


            console.log(
                "AITU Notes: база данных загружена.",
                notes.length,
                "конспектов"
            );

        } catch (error) {

            console.error(
                "AITU Notes initialization error:",
                error
            );


            showToast(
                "Не удалось открыть базу конспектов."
            );

        }

    }


    init();

})();